import type { WebGLSupportResult } from '../types/anatomy';

/**
 * Tarayıcıda WebGL2 / WebGL1 desteğini güvenli biçimde kontrol eder.
 * Sızıntı olmaması için test amaçlı oluşturulan bağlamı hemen serbest bırakır.
 */
export function checkWebGLSupport(): WebGLSupportResult {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      supported: false,
      version: null,
      reason: 'Tarayıcı ortamı algılanamadı.',
    };
  }

  try {
    const canvas = document.createElement('canvas');

    const gl2 = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    if (gl2) {
      gl2.getExtension('WEBGL_lose_context')?.loseContext();
      return { supported: true, version: 'webgl2' };
    }

    const gl1 =
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      (canvas.getContext('experimental-webgl', {
        failIfMajorPerformanceCaveat: false,
      }) as WebGLRenderingContext | null);

    if (gl1) {
      gl1.getExtension('WEBGL_lose_context')?.loseContext();
      return { supported: true, version: 'webgl' };
    }

    return {
      supported: false,
      version: null,
      reason:
        'Tarayıcınız veya cihazınız WebGL donanım hızlandırmasını desteklemiyor ya da devre dışı bırakılmış.',
    };
  } catch (error) {
    return {
      supported: false,
      version: null,
      reason:
        error instanceof Error
          ? `WebGL başlatılırken hata oluştu: ${error.message}`
          : 'WebGL başlatılırken beklenmeyen bir hata oluştu.',
    };
  }
}
