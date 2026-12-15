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
     * Kirim push notification FCM ke perangkat aktif pemilik NGL.
     */
    public function sendNewMessageNotification(Ngl $ngl, Message $message): void
    {
        Log::info('FCM DIAG: Proses pengiriman notifikasi dimulai.', [
            'ngl_id' => $ngl->id,
            'message_id' => $message->id,
            'ngl_status' => $ngl->status,
        ]);

        if (!config('services.fcm.enabled', true)) {
            Log::warning('FCM DIAG: Pengiriman dilewati karena FCM dinonaktifkan.');
            return;
        }

        if ($ngl->trashed() || $ngl->status !== 'active') {
            Log::warning('FCM DIAG: NGL tidak aktif atau sudah dihapus.', [
                'ngl_id' => $ngl->id,
            ]);
            return;
        }

        $owner = $ngl->owner;

        if (!$owner instanceof User) {
            Log::warning('FCM DIAG: Pemilik NGL tidak ditemukan.', [
                'ngl_id' => $ngl->id,
            ]);
            return;
        }

        if (($owner->status ?? 'active') !== 'active') {
            Log::warning('FCM DIAG: Akun pemilik tidak aktif.', [
                'owner_id' => $owner->id,
            ]);
            return;
        }

        if (!(bool) ($owner->notify_new_message ?? true)) {
            Log::info('FCM DIAG: Notifikasi pesan dinonaktifkan oleh pemilik.', [
                'owner_id' => $owner->id,
            ]);
            return;
        }

        $tokens = UserDeviceToken::query()
            ->where('user_id', $owner->id)
            ->where('is_active', true)
            ->orderByDesc('last_used_at')
            ->get();

        Log::info('FCM DIAG: Pemeriksaan token perangkat selesai.', [
            'owner_id' => $owner->id,
            'active_token_count' => $tokens->count(),
        ]);

        if ($tokens->isEmpty()) {
            Log::warning('FCM DIAG: Tidak ditemukan token perangkat aktif.', [
                'owner_id' => $owner->id,
            ]);
            return;
        }

        $credentials = $this->resolveServiceAccountCredentials();

        if ($credentials === null) {
            Log::error('FCM DIAG: Kredensial Firebase tidak tersedia atau tidak valid.');
            return;
        }

        Log::info('FCM DIAG: Kredensial Firebase berhasil dibaca.');

        $projectId = trim(
            (string) (
                config('services.fcm.project_id')
                ?: ($credentials['project_id'] ?? '')
            )
        );

        if ($projectId === '') {
            Log::error('FCM DIAG: FIREBASE_PROJECT_ID tidak tersedia.');
            return;
        }

        $accessToken = $this->getAccessToken($credentials);

        if ($accessToken === null) {
            Log::error('FCM DIAG: OAuth access token tidak berhasil diperoleh.');
            return;
        }

        Log::info('FCM DIAG: OAuth access token tersedia.');

        $endpoint = "https://fcm.googleapis.com/v1/projects/{$projectId}/messages:send";

        $uniqueTokens = $tokens->unique('token_hash');

        Log::info('FCM DIAG: Memulai pengiriman ke token unik.', [
            'unique_token_count' => $uniqueTokens->count(),
            'ngl_id' => $ngl->id,
            'message_id' => $message->id,
        ]);

        foreach ($uniqueTokens as $deviceToken) {
            $this->dispatchToSingleToken(
                endpoint: $endpoint,
                accessToken: $accessToken,
                deviceToken: $deviceToken,
                ngl: $ngl,
                message: $message,
            );
        }

        Log::info('FCM DIAG: Proses pengiriman seluruh token selesai.', [
            'ngl_id' => $ngl->id,
            'message_id' => $message->id,
        ]);
    }

    private function dispatchToSingleToken(
        string $endpoint,
        string $accessToken,
        UserDeviceToken $deviceToken,
        Ngl $ngl,
        Message $message,
    ): void {
        try {
            Log::info('FCM DIAG: Mengirim notifikasi ke perangkat.', [
                'device_token_id' => $deviceToken->id,
            ]);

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
                $deviceToken->forceFill([
                    'last_used_at' => now(),
                ])->saveQuietly();

                Log::info('FCM DIAG: Firebase menerima permintaan pengiriman.', [
                    'device_token_id' => $deviceToken->id,
                    'http_status' => $response->status(),
                    'message_id' => $message->id,
                    'firebase_message_name' => $response->json('name'),
                ]);

                return;
            }

            $errorDetails = $this->getSafeErrorDetails($response);

            if ($this->shouldDeactivateToken($response)) {
                $deviceToken->forceFill([
                    'is_active' => false,
                ])->saveQuietly();

                Log::warning('FCM DIAG: Token dinonaktifkan karena tidak valid.', [
                    'device_token_id' => $deviceToken->id,
                    'http_status' => $response->status(),
                    'firebase_error' => $errorDetails,
                ]);

                return;
            }

            Log::error('FCM DIAG: Firebase menolak pengiriman notifikasi.', [
                'device_token_id' => $deviceToken->id,
                'http_status' => $response->status(),
                'firebase_error' => $errorDetails,
            ]);

        } catch (Throwable $exception) {
            Log::error('FCM DIAG: Exception saat mengirim notifikasi.', [
                'device_token_id' => $deviceToken->id,
                'exception_class' => get_class($exception),
                'error' => $exception->getMessage(),
            ]);
        }
    }

    /**
     * Mengambil detail error Firebase tanpa mencatat token atau kredensial.
     */
    private function getSafeErrorDetails(Response $response): array
    {
        $body = $response->json();

        if (!is_array($body)) {
            return [
                'status' => 'UNKNOWN',
                'message' => 'Respons Firebase bukan JSON valid.',
            ];
        }

        $error = $body['error'] ?? [];

        $safeDetails = [];

        foreach (($error['details'] ?? []) as $detail) {
            if (!is_array($detail)) {
                continue;
            }

            $safeDetails[] = [
                'type' => $detail['@type'] ?? null,
                'error_code' => $detail['errorCode'] ?? null,
            ];
        }

        return [
            'status' => $error['status'] ?? null,
            'message' => $error['message'] ?? null,
            'details' => $safeDetails,
        ];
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

        $errorMessage = mb_strtolower(
            (string) ($body['error']['message'] ?? '')
        );

        return str_contains(
            $errorMessage,
            'registration token is not a valid fcm registration token'
        );
    }

    /**
     * Membaca kredensial Firebase dari Base64, JSON, atau file.
     *
     * @return array{client_email: string, private_key: string, project_id?: string}|null
     */
    private function resolveServiceAccountCredentials(): ?array
    {
        $decoded = null;

        // Prioritas 1: JSON Base64.
        $base64 = config('services.fcm.credentials_json_base64');

        if (is_string($base64) && trim($base64) !== '') {
            $json = base64_decode(trim($base64), true);

            if ($json !== false) {
                $decoded = json_decode($json, true);
            }

            if (!is_array($decoded)) {
                Log::error('FCM DIAG: Kredensial Firebase Base64 tidak valid.', [
                    'json_error' => json_last_error_msg(),
                ]);
            }
        }

        // Prioritas 2: JSON biasa.
        if (!is_array($decoded)) {
            $rawJson = config('services.fcm.credentials_json');

            if (is_string($rawJson) && trim($rawJson) !== '') {
                $decoded = json_decode($rawJson, true);

                if (!is_array($decoded)) {
                    Log::error('FCM DIAG: FIREBASE_CREDENTIALS_JSON bukan JSON valid.', [
                        'json_error' => json_last_error_msg(),
                    ]);
                }
            }
        }

        // Prioritas 3: File kredensial.
        if (!is_array($decoded)) {
            $path = config('services.fcm.credentials');

            if (is_string($path) && trim($path) !== '') {
                $resolvedPath = $this->resolveCredentialPath($path);

                if (is_file($resolvedPath) && is_readable($resolvedPath)) {
                    $content = file_get_contents($resolvedPath);

                    if (is_string($content)) {
                        $decoded = json_decode($content, true);
                    }

                    if (!is_array($decoded)) {
                        Log::error('FCM DIAG: Isi file kredensial Firebase bukan JSON valid.');
                    }
                } else {
                    Log::error('FCM DIAG: File kredensial Firebase tidak ditemukan atau tidak dapat dibaca.');
                }
            }
        }

        if (!is_array($decoded)) {
            Log::error('FCM DIAG: Kredensial Firebase tidak tersedia atau tidak valid.');
            return null;
        }

        $clientEmail = trim((string) ($decoded['client_email'] ?? ''));
        $privateKey = (string) ($decoded['private_key'] ?? '');

        if ($clientEmail === '' || trim($privateKey) === '') {
            Log::error('FCM DIAG: Kredensial tidak lengkap (client_email/private_key).');
            return null;
        }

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
            Log::info('FCM DIAG: OAuth access token menggunakan cache.');
            return $cached;
        }

        Log::info('FCM DIAG: Meminta OAuth access token baru.');

        $jwt = $this->createSignedJwt(
            $credentials['client_email'],
            $credentials['private_key']
        );

        if ($jwt === null) {
            Log::error('FCM DIAG: Pembuatan signed JWT gagal.');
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
                Log::error('FCM DIAG: Google OAuth menolak permintaan.', [
                    'http_status' => $response->status(),
                    'oauth_error' => $response->json('error'),
                    'oauth_description' => $response->json('error_description'),
                ]);

                return null;
            }

            $token = (string) ($response->json('access_token') ?? '');

            if ($token === '') {
                Log::error('FCM DIAG: OAuth berhasil tetapi access token kosong.');
                return null;
            }

            $expiresIn = max(
                300,
                (int) ($response->json('expires_in') ?? 3600)
            );

            Cache::put(
                $cacheKey,
                $token,
                now()->addSeconds($expiresIn - 120)
            );

            Log::info('FCM DIAG: OAuth access token berhasil diperoleh.');

            return $token;

        } catch (Throwable $exception) {
            Log::error('FCM DIAG: Exception saat meminta OAuth token.', [
                'exception_class' => get_class($exception),
                'error' => $exception->getMessage(),
            ]);

            return null;
        }
    }

    private function createSignedJwt(
        string $clientEmail,
        string $privateKey
    ): ?string {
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

        $signed = @openssl_sign(
            $unsigned,
            $signature,
            $privateKey,
            OPENSSL_ALGO_SHA256
        );

        if (!$signed) {
            Log::error('FCM DIAG: Gagal menandatangani JWT dengan private key.');
            return null;
        }

        return "{$unsigned}." . $this->base64UrlEncode($signature);
    }

    private function base64UrlEncode(string $value): string
    {
        return rtrim(
            strtr(base64_encode($value), '+/', '-_'),
            '='
        );
    }
}
