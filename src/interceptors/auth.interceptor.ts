import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const rawToken = localStorage.getItem('token');

  if (rawToken) {
    const jwt = rawToken.split(',')[0]; 

    const cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${jwt}`,
      },
    });

    return next(cloned);
  }

  return next(req);
};