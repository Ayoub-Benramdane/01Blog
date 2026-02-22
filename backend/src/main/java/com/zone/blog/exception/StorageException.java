package com.zone.blog.exception;

import org.springframework.http.HttpStatus;

public class StorageException extends ApiException {
    public StorageException(String errorCode, String message) {
        super(errorCode, message);
    }

    public StorageException(String errorCode, String message, Throwable cause) {
        super(errorCode, message, cause);
    }

    public HttpStatus getHttpStatus() {
        return HttpStatus.INTERNAL_SERVER_ERROR;
    }
}
