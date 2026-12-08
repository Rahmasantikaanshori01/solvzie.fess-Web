<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\Ngl;
use App\Models\User;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;

class DashboardController extends Controller
{
    private const MONTH_LABELS = [
        1 => 'Jan',
        2 => 'Feb',
        3 => 'Mar',
        4 => 'Apr',
        5 => 'Mei',
        6 => 'Jun',
        7 => 'Jul',
        8 => 'Agu',
        9 => 'Sep',
        10 => 'Okt',
        11 => 'Nov',
        12 => 'Des',
    ];

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'period' => ['sometimes', 'string', Rule::in(['7d', '30d'])],
            'chart_range' => ['sometimes', 'string', Rule::in(['this_month', 'this_year'])],
        ]);

        $period = $validated['period'] ?? '7d';
        $chartRange = $validated['chart_range'] ?? 'this_month';
        $now = Carbon::now();

        $days = $period === '30d' ? 30 : 7;
        $currentStart = $now->copy()->subDays($days);
        $previousStart = $now->copy()->subDays($days * 2);

        return response()->json([
            'message' => 'Ringkasan dashboard berhasil diambil',
            'data' => [
                'total_users' => User::query()->count(),
                'total_ngl' => Ngl::query()->count(),
                'total_messages' => Message::query()->count(),
                'trend' => [
                    'users' => $this->calculateTrend(User::class, $currentStart, $previousStart, $now),
                    'ngl' => $this->calculateTrend(Ngl::class, $currentStart, $previousStart, $now),
                    'messages' => $this->calculateTrend(Message::class, $currentStart, $previousStart, $now),
                ],
                'activity_series' => $this->buildActivitySeries($chartRange, $now),
                'recent_activities' => $this->buildRecentActivities(),
            ],
        ]);
    }

    /**
     * Hitung persentase pertumbuhan pada periode berjalan vs periode sebelumnya.
     *
     * @param class-string<Model> $modelClass
     */
    private function calculateTrend(
        string $modelClass,
        CarbonInterface $currentStart,
        CarbonInterface $previousStart,
        CarbonInterface $now,
    ): int {
        $currentCount = $modelClass::query()
            ->whereBetween('created_at', [$currentStart, $now])
            ->count();

        $previousCount = $modelClass::query()
            ->where('created_at', '>=', $previousStart)
            ->where('created_at', '<', $currentStart)
            ->count();

        if ($currentCount === 0 && $previousCount === 0) {
            return 0;
        }

        if ($previousCount === 0) {
            return 100;
        }

        return (int) round((($currentCount - $previousCount) / $previousCount) * 100);
    }

    /**
     * Bangun seri aktivitas real berdasarkan timestamp user, NGL, dan pesan.
     *
     * @return list<array{label: string, value: int}>
     */
    private function buildActivitySeries(string $chartRange, CarbonInterface $now): array
    {
        if ($chartRange === 'this_year') {
            return $this->buildYearlySeries($now);
        }

        return $this->buildMonthlySeries($now);
    }

    /**
     * @return list<array{label: string, value: int}>
     */
    private function buildMonthlySeries(CarbonInterface $now): array
    {
        $monthStart = $now->copy()->startOfMonth();
        $monthEnd = $now->copy()->endOfMonth();
        $daysInMonth = $monthEnd->day;
        $monthShort = self::MONTH_LABELS[$now->month] ?? $now->format('M');

        $ranges = [
            [1, 5],
            [6, 10],
            [11, 15],
            [16, 20],
            [21, 25],
            [26, $daysInMonth],
        ];

        $timestamps = $this->collectTimestampsInRange($monthStart, $monthEnd);

        return array_map(
            static function (array $range) use ($timestamps, $monthShort): array {
                [$startDay, $endDay] = $range;
                $count = $timestamps->filter(
                    static fn (CarbonInterface $ts): bool => $ts->day >= $startDay && $ts->day <= $endDay,
                )->count();

                return [
                    'label' => "{$startDay}-{$endDay} {$monthShort}",
                    'value' => $count,
                ];
            },
            $ranges,
        );
    }

    /**
     * @return list<array{label: string, value: int}>
     */
    private function buildYearlySeries(CarbonInterface $now): array
    {
        $yearStart = $now->copy()->startOfYear();
        $yearEnd = $now->copy()->endOfYear();
        $timestamps = $this->collectTimestampsInRange($yearStart, $yearEnd);

        $series = [];
        for ($month = 1; $month <= 12; $month++) {
            $count = $timestamps->filter(
                static fn (CarbonInterface $ts): bool => $ts->month === $month,
            )->count();

            $series[] = [
                'label' => self::MONTH_LABELS[$month],
                'value' => $count,
            ];
        }

        return $series;
    }

    /**
     * @return Collection<int, CarbonInterface>
     */
    private function collectTimestampsInRange(CarbonInterface $start, CarbonInterface $end): Collection
    {
        $userDates = User::query()
            ->whereBetween('created_at', [$start, $end])
            ->pluck('created_at');

        $nglDates = Ngl::query()
            ->whereBetween('created_at', [$start, $end])
            ->pluck('created_at');

        $messageDates = Message::query()
            ->whereBetween('created_at', [$start, $end])
            ->pluck('created_at');

        return collect()
            ->concat($userDates)
            ->concat($nglDates)
            ->concat($messageDates)
            ->filter(static fn (mixed $value): bool => $value !== null)
            ->map(static fn (mixed $value): Carbon => $value instanceof Carbon ? $value : Carbon::parse((string) $value));
    }

    /**
     * Ambil aktivitas terbaru platform dari data real users, NGL, dan messages.
     *
     * @return list<array{id: string, type: string, title: string, time_label: string}>
     */
    private function buildRecentActivities(int $limit = 5): array
    {
        $events = collect();

        $recentUsers = User::query()
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit($limit)
            ->get(['id', 'username', 'name', 'created_at']);

        foreach ($recentUsers as $user) {
            if ($user->created_at === null) {
                continue;
            }
            $label = $user->username ?: $user->name;
            $events->push([
                'id' => "user-{$user->id}",
                'type' => 'user',
                'title' => "User terdaftar: {$label}",
                'timestamp' => Carbon::parse($user->created_at),
            ]);
        }

        $recentNgls = Ngl::query()
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit($limit)
            ->get(['id', 'title', 'created_at']);

        foreach ($recentNgls as $ngl) {
            if ($ngl->created_at === null) {
                continue;
            }
            $events->push([
                'id' => "ngl-{$ngl->id}",
                'type' => 'ngl',
                'title' => "NGL dibuat: {$ngl->title}",
                'timestamp' => Carbon::parse($ngl->created_at),
            ]);
        }

        $recentMessages = Message::query()
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit($limit)
            ->get(['id', 'created_at']);

        foreach ($recentMessages as $message) {
            if ($message->created_at === null) {
                continue;
            }
            $events->push([
                'id' => "message-{$message->id}",
                'type' => 'message',
                'title' => 'Pesan anonim baru masuk',
                'timestamp' => Carbon::parse($message->created_at),
            ]);
        }

        return $events
            ->sortByDesc(static fn (array $item): int => $item['timestamp']->getTimestamp())
            ->take($limit)
            ->values()
            ->map(static fn (array $item): array => [
                'id' => $item['id'],
                'type' => $item['type'],
                'title' => $item['title'],
                'time_label' => $item['timestamp']->copy()->locale('id')->diffForHumans(),
            ])
            ->all();
    }
}

