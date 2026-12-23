<?php

namespace App\Services;

use App\Models\Admin;
use App\Models\PremiumOrder;
use App\Models\User;
use App\Models\UserMembership;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Throwable;

class MembershipService
{
    public const PROOF_DISK = 'local';

    /**
     * @return list<array<string, mixed>>
     */
    public function getPlans(): array
    {
        $plans = config('membership.plans', []);

        return array_values(array_map(static function (array $plan): array {
            return [
                'code' => (string) $plan['code'],
                'name' => (string) $plan['name'],
                'price' => (int) $plan['price'],
                'duration_days' => $plan['duration_days'] !== null ? (int) $plan['duration_days'] : null,
                'purchasable' => (bool) ($plan['purchasable'] ?? false),
            ];
        }, $plans));
    }

    /**
     * @return array<string, mixed>
     */
    public function getPurchasablePlanOrFail(string $planCode): array
    {
        $normalized = strtoupper(trim($planCode));
        $plan = config("membership.plans.{$normalized}");

        if (!is_array($plan) || !($plan['purchasable'] ?? false)) {
            throw ValidationException::withMessages([
                'plan_code' => ['Paket yang dipilih tidak tersedia untuk pembelian.'],
            ]);
        }

        return [
            'code' => (string) $plan['code'],
            'name' => (string) $plan['name'],
            'price' => (int) $plan['price'],
            'duration_days' => (int) $plan['duration_days'],
        ];
    }

    public function getOrCreateMembership(User $user): UserMembership
    {
        return UserMembership::query()->firstOrCreate(
            ['user_id' => $user->id],
            [
                'plan_code' => UserMembership::PLAN_FREE,
                'started_at' => null,
                'expires_at' => null,
            ],
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function getStatus(User $user): array
    {
        $membership = $this->getOrCreateMembership($user);
        $isPremiumActive = $membership->isPremiumActive();
        $effectivePlan = $isPremiumActive ? $membership->plan_code : UserMembership::PLAN_FREE;
        $planConfig = config("membership.plans.{$effectivePlan}", []);
        $isExpired = $membership->plan_code !== UserMembership::PLAN_FREE
            && $membership->expires_at !== null
            && !$membership->expires_at->isFuture();

        $remainingDays = 0;
        if ($isPremiumActive && $membership->expires_at !== null) {
            $secondsLeft = max(0, now()->diffInSeconds($membership->expires_at, false));
            $remainingDays = (int) ceil($secondsLeft / 86400);
        }

        return [
            'plan_code' => $effectivePlan,
            'plan_name' => (string) ($planConfig['name'] ?? $effectivePlan),
            'is_premium' => $isPremiumActive,
            'is_expired' => $isExpired,
            'started_at' => $isPremiumActive ? $membership->started_at?->toISOString() : null,
            'expires_at' => $isPremiumActive ? $membership->expires_at?->toISOString() : null,
            'remaining_days' => $remainingDays,
            'last_plan_code' => $membership->plan_code,
            'last_expires_at' => $membership->expires_at?->toISOString(),
        ];
    }

    public function createOrder(
        User $user,
        string $planCode,
        string $paymentMethod,
        UploadedFile $paymentProof,
    ): PremiumOrder {
        $plan = $this->getPurchasablePlanOrFail($planCode);
        $normalizedMethod = strtolower(trim($paymentMethod));
        $allowedMethods = config('membership.payment_methods', ['bank', 'qris']);

        if (!in_array($normalizedMethod, $allowedMethods, true)) {
            throw ValidationException::withMessages([
                'payment_method' => ['Metode pembayaran harus bank atau qris.'],
            ]);
        }

        $extension = strtolower($paymentProof->getClientOriginalExtension() ?: 'jpg');
        if (!in_array($extension, ['jpg', 'jpeg', 'png'], true)) {
            $extension = 'jpg';
        }

        $filename = Str::uuid()->toString() . '.' . $extension;
        $directory = "premium-proofs/{$user->id}";
        $storedPath = $paymentProof->storeAs($directory, $filename, self::PROOF_DISK);

        if (!$storedPath) {
            throw new \RuntimeException('Gagal menyimpan bukti pembayaran.');
        }

        try {
            return DB::transaction(function () use ($user, $plan, $normalizedMethod, $storedPath): PremiumOrder {
                return PremiumOrder::query()->create([
                    'order_code' => $this->generateOrderCode(),
                    'user_id' => $user->id,
                    'plan_code' => $plan['code'],
                    'amount' => $plan['price'],
                    'duration_days' => $plan['duration_days'],
                    'payment_method' => $normalizedMethod,
                    'payment_proof' => $storedPath,
                    'status' => PremiumOrder::STATUS_PENDING,
                ]);
            });
        } catch (Throwable $exception) {
            Storage::disk(self::PROOF_DISK)->delete($storedPath);
            throw $exception;
        }
    }

    public function approveOrder(int $orderId, Admin $admin): PremiumOrder
    {
        return DB::transaction(function () use ($orderId, $admin): PremiumOrder {
            /** @var PremiumOrder|null $order */
            $order = PremiumOrder::query()
                ->whereKey($orderId)
                ->lockForUpdate()
                ->first();

            if (!$order) {
                throw new NotFoundHttpException('Order premium tidak ditemukan.');
            }

            if ($order->status !== PremiumOrder::STATUS_PENDING) {
                throw new ConflictHttpException('Order ini sudah diproses dan tidak dapat disetujui kembali.');
            }

            /** @var UserMembership|null $membership */
            $membership = UserMembership::query()
                ->where('user_id', $order->user_id)
                ->lockForUpdate()
                ->first();

            if (!$membership) {
                $membership = UserMembership::query()->create([
                    'user_id' => $order->user_id,
                    'plan_code' => UserMembership::PLAN_FREE,
                    'started_at' => null,
                    'expires_at' => null,
                ]);
            }

            $now = now();
            $hasActivePremium = $membership->plan_code !== UserMembership::PLAN_FREE
                && $membership->expires_at !== null
                && $membership->expires_at->isFuture();

            $baseTime = $hasActivePremium ? $membership->expires_at->copy() : $now->copy();
            $newExpiresAt = $baseTime->addDays((int) $order->duration_days);

            $membership->update([
                'plan_code' => $order->plan_code,
                'started_at' => $hasActivePremium && $membership->started_at ? $membership->started_at : $now,
                'expires_at' => $newExpiresAt,
            ]);

            $order->update([
                'status' => PremiumOrder::STATUS_APPROVED,
                'rejection_reason' => null,
                'reviewed_by' => $admin->id,
                'reviewed_at' => $now,
                'activated_at' => $now,
                'expires_at' => $newExpiresAt,
            ]);

            return $order->fresh(['user', 'reviewer']);
        });
    }

    public function rejectOrder(int $orderId, Admin $admin, string $rejectionReason): PremiumOrder
    {
        return DB::transaction(function () use ($orderId, $admin, $rejectionReason): PremiumOrder {
            /** @var PremiumOrder|null $order */
            $order = PremiumOrder::query()
                ->whereKey($orderId)
                ->lockForUpdate()
                ->first();

            if (!$order) {
                throw new NotFoundHttpException('Order premium tidak ditemukan.');
            }

            if ($order->status !== PremiumOrder::STATUS_PENDING) {
                throw new ConflictHttpException('Order ini sudah diproses dan tidak dapat ditolak kembali.');
            }

            $order->update([
                'status' => PremiumOrder::STATUS_REJECTED,
                'rejection_reason' => trim($rejectionReason),
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
                'activated_at' => null,
                'expires_at' => null,
            ]);

            return $order->fresh(['user', 'reviewer']);
        });
    }

    private function generateOrderCode(): string
    {
        do {
            $code = 'SF-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6));
        } while (PremiumOrder::query()->where('order_code', $code)->exists());

        return $code;
    }
}
