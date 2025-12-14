<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Posts\{
    IndexController, ShowController, StoreController, UpdateController, DestroyController
};

Route::prefix('auth')->group(function () {
    Route::post('register', RegisterController::class);
    Route::post('login',    LoginController::class);
});

Route::middleware('auth:api')->group(function () {
    Route::get('/posts',       IndexController::class);
    Route::get('/posts/{id}',  ShowController::class);

    Route::post('/posts',      StoreController::class);
    Route::put('/posts/{post}', UpdateController::class);
    Route::delete('/posts/{post}', DestroyController::class);
});
