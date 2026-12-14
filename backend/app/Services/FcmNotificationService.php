<?php

namespace App\Services;

use App\Models\Message;
use App\Models\Ngl;
use App\Models\User;
use App\Models\UserDeviceToken;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class FcmNotificationService
{
    private const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
    private const FCM_SCOPE = 'https://www.googleapis.com/auth/firebase.messaging';
    private const ANDROID_CHANNEL_ID = 'solvzie_new_messages';

    /**
     * Kirim push notification FCM ke seluruh perangkat aktif milik pemilik NGL.
     * Gagal kirim tidak boleh menggagalkan penyimpanan pesan atau API response.
     */
    public function sendNewMessageNotification(Ngl $ngl, Message $message): void
    {
        if (!config('services.fcm.enabled', true)) {
            return;
        }

        if ($ngl->trashed() || $ngl->status !== 'active') {
            return;
        }

        $owner = $ngl->owner;
        if (!$owner instanceof User) {
            return;
        }

        if (($owner->status ?? 'active') !== 'active') {
            return;
        }

        if (!(bool) ($owner->notify_new_message ?? true)) {
            return;
        }

        $tokens = UserDeviceToken::query()
            ->where('user_id', $owner->id)
            ->where('is_active', true)
            ->orderByDesc('last_used_at')
            ->get();

        if ($tokens->isEmpty()) {
            return;
        }

        $credentials = $this->resolveServiceAccountCredentials();
        if ($credentials === null) {
            return;
        }

        $projectId = trim((string) (config('services.fcm.project_id') ?: ($credentials['project_id'] ?? '')));
        if ($projectId === '') {
            Log::warning('FCM skipped: FIREBASE_PROJECT_ID tidak tersedia.');
            return;
        }

        $accessToken = $this->getAccessToken($credentials);
        if ($accessToken === null) {
            return;
        }

        $endpoint = "https://fcm.googleapis.com/v1/projects/{$projectId}/messages:send";

        // Hindari pengiriman ganda ke token yang sama.
        $uniqueTokens = $tokens->unique('token_hash');

        foreach ($uniqueTokens as $deviceToken) {
            $this->dispatchToSingleToken(
                endpoint: $endpoint,
                accessToken: $accessToken,
                deviceToken: $deviceToken,
                ngl: $ngl,
                message: $message,
            );
        }
    }

    private function dispatchToSingleToken(
        string $endpoint,
        string $accessToken,
        UserDeviceToken $deviceToken,
        Ngl $ngl,
        Message $message,
    ): void {
        try {
            $payload = [
                'message' => [
                    'token' => $deviceToken->fcm_token,
                    'notification' => [
                        'title' => 'Pesan Baru! 💌',
                        'body' => 'Kamu mendapatkan pesan baru di Solvzie.fess.',
                    ],
                    'data' => [
                        'type' => 'new_message',
                        'route' => 'inbox',
                        'ngl_id' => (string) $ngl->id,
                        'message_id' => (string) $message->id,
                    ],
                    'android' => [
                        'priority' => 'HIGH',
                        'notification' => [
                            'channel_id' => self::ANDROID_CHANNEL_ID,
                            'sound' => 'default',
                            'click_action' => 'FLUTTER_NOTIFICATION_CLICK',
                        ],
                    ],
                ],
            ];

            $response = Http::withToken($accessToken)
                ->acceptJson()
                ->connectTimeout(3)
                ->timeout(5)
                ->post($endpoint, $payload);

            if ($response->successful()) {
                $deviceToken->forceFill(['last_used_at' => now()])->saveQuietly();
                return;
            }

            if ($this->shouldDeactivateToken($response)) {
                $deviceToken->forceFill(['is_active' => false])->saveQuietly();
                Log::info('FCM token dinonaktifkan karena tidak valid/unregistered.', [
                    'device_token_id' => $deviceToken->id,
                    'status' => $response->status(),
                ]);
                return;
            }

            Log::warning('FCM gagal mengirim notifikasi.', [
                'device_token_id' => $deviceToken->id,
                'status' => $response->status(),
            ]);
        } catch (Throwable $exception) {
            Log::warning('FCM exception saat mengirim notifikasi.', [
                'device_token_id' => $deviceToken->id,
                'error' => $exception->getMessage(),
            ]);
        }
    }

    private function shouldDeactivateToken(Response $response): bool
    {
        if ($response->status() === 404) {
            return true;
        }

        if ($response->status() !== 400) {
            return false;
        }

        $body = $response->json();
        $status = (string) ($body['error']['status'] ?? '');
        if ($status === 'NOT_FOUND') {
            return true;
        }

        $details = $body['error']['details'] ?? [];
        if (is_array($details)) {
            foreach ($details as $detail) {
                $errorCode = (string) ($detail['errorCode'] ?? '');
                if (in_array($errorCode, ['UNREGISTERED', 'SENDER_ID_MISMATCH'], true)) {
                    return true;
                }
            }
        }

        $errorMessage = mb_strtolower((string) ($body['error']['message'] ?? ''));
        return str_contains($errorMessage, 'registration token is not a valid fcm registration token');
    }

    /**
     * @return array{client_email: string, private_key: string, project_id?: string}|null
     */
    private function resolveServiceAccountCredentials(): ?array
    {
        $rawJson = config('services.fcm.credentials_json');
        $decoded = null;

        if (is_string($rawJson) && trim($rawJson) !== '') {
            $decoded = json_decode($rawJson, true);
        } else {
            $path = config('services.fcm.credentials');
            if (is_string($path) && trim($path) !== '') {
                $resolvedPath = $this->resolveCredentialPath($path);
                if (is_file($resolvedPath) && is_readable($resolvedPath)) {
                    $content = file_get_contents($resolvedPath);
                    if (is_string($content)) {
                        $decoded = json_decode($content, true);
                    }
                }
            }
        }

        if (!is_array($decoded)) {
            return null;
        }

        $clientEmail = trim((string) ($decoded['client_email'] ?? ''));
        $privateKey = (string) ($decoded['private_key'] ?? '');

        if ($clientEmail === '' || trim($privateKey) === '') {
            Log::warning('FCM credentials tidak lengkap (client_email / private_key kosong).');
            return null;
        }

        // Tangani newline escape "\n" ketika JSON disimpan dalam satu baris env.
        $decoded['private_key'] = str_replace('\n', "\n", $privateKey);

        return $decoded;
    }

    private function resolveCredentialPath(string $path): string
    {
        $trimmed = trim($path);
        if (
            str_starts_with($trimmed, '/')
            || preg_match('/^[A-Za-z]:[\\\\\\/]/', $trimmed) === 1
        ) {
            return $trimmed;
        }

        return base_path($trimmed);
    }

    /**
     * @param array{client_email: string, private_key: string, project_id?: string} $credentials
     */
    private function getAccessToken(array $credentials): ?string
    {
        $cacheKey = 'fcm_oauth_access_token_' . sha1($credentials['client_email']);

        $cached = Cache::get($cacheKey);
        if (is_string($cached) && $cached !== '') {
            return $cached;
        }

        $jwt = $this->createSignedJwt($credentials['client_email'], $credentials['private_key']);
        if ($jwt === null) {
            return null;
        }

        try {
            $response = Http::asForm()
                ->connectTimeout(3)
                ->timeout(5)
                ->post(self::OAUTH_TOKEN_URL, [
                    'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                    'assertion' => $jwt,
                ]);

            if (!$response->successful()) {
                Log::warning('FCM gagal mengambil OAuth access token.', [
                    'status' => $response->status(),
                ]);
                return null;
            }

            $token = (string) ($response->json('access_token') ?? '');
            if ($token === '') {
                return null;
            }

            $expiresIn = max(300, (int) ($response->json('expires_in') ?? 3600));
            Cache::put($cacheKey, $token, now()->addSeconds($expiresIn - 120));

            return $token;
        } catch (Throwable $exception) {
            Log::warning('FCM OAuth token request exception.', [
                'error' => $exception->getMessage(),
            ]);
            return null;
        }
    }

    private function createSignedJwt(string $clientEmail, string $privateKey): ?string
    {
        $now = time();
        $header = $this->base64UrlEncode((string) json_encode([
            'alg' => 'RS256',
            'typ' => 'JWT',
        ]));
        $claims = $this->base64UrlEncode((string) json_encode([
            'iss' => $clientEmail,
            'scope' => self::FCM_SCOPE,
            'aud' => self::OAUTH_TOKEN_URL,
            'iat' => $now,
            'exp' => $now + 3600,
        ]));

        $unsigned = "{$header}.{$claims}";
        $signature = '';
        $signed = @openssl_sign($unsigned, $signature, $privateKey, OPENSSL_ALGO_SHA256);
        if (!$signed) {
            Log::warning('FCM gagal menandatangani JWT dengan private key.');
            return null;
        }

        return "{$unsigned}." . $this->base64UrlEncode($signature);
    }

    private function base64UrlEncode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }
}

