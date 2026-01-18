import { Injectable } from '@angular/core';
import {
    HttpInterceptor,
    HttpRequest,
    HttpHandler,
    HttpEvent
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {



    constructor() { }

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const isAuthEndpoint = req.url.includes('/auth/login') || req.url.includes('/auth/register');
        
        if (isAuthEndpoint) {
            return next.handle(req);
        }

        const token = localStorage.getItem('token');
        let clonedReq = req;

        if (token) {
            clonedReq = req.clone({
                setHeaders: {
                    Authorization: `Bearer ${token}`
                }
            });
        }

        return next.handle(clonedReq)
    }
}
