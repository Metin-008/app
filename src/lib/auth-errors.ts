import { FirebaseError } from 'firebase/app';

const messages: Record<string, string> = {
  'auth/email-already-in-use': 'Bu e-poçt ünvanı artıq istifadə olunur.',
  'auth/invalid-credential': 'E-poçt və ya şifrə yanlışdır.',
  'auth/invalid-email': 'E-poçt ünvanı düzgün deyil.',
  'auth/operation-not-allowed': 'E-poçt və şifrə ilə giriş Firebase-də aktiv deyil. Layihə sahibi Authentication → Sign-in method bölməsindən Email/Password üsulunu aktiv etməlidir.',
  'auth/configuration-not-found': 'Firebase giriş ayarı tamamlanmayıb. Layihə sahibi Email/Password giriş üsulunu aktiv etməlidir.',
  'auth/weak-password': 'Şifrə ən azı 6 simvoldan ibarət olmalıdır.',
  'auth/network-request-failed': 'Şəbəkə bağlantısını yoxlayın.',
  'auth/too-many-requests': 'Çox sayda cəhd edildi. Bir qədər sonra yenidən yoxlayın.',
};

export function getAuthErrorMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    return messages[error.code] ?? 'Əməliyyat tamamlanmadı. Yenidən cəhd edin.';
  }

  return error instanceof Error ? error.message : 'Naməlum xəta baş verdi.';
}
