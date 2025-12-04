use actix_web::{get, post, web, HttpRequest, HttpResponse, Responder};
use jsonwebtoken::{encode, EncodingKey, Header};
use serde::{Deserialize, Serialize};
use crate::middleware::auth::Claims;

// Example login request
#[derive(Deserialize)]
pub struct LoginRequest {
    pub username: String,
    pub password: String,
}

// Example login response
#[derive(Serialize)]
pub struct LoginResponse {
    pub token: String,
}

// Login endpoint - generates JWT token
#[post("/api/login")]
pub async fn login(credentials: web::Json<LoginRequest>) -> impl Responder {
    // In production, validate credentials against database
    if credentials.username == "admin" && credentials.password == "password" {
        let claims = Claims {
            sub: credentials.username.clone(),
            exp: (chrono::Utc::now() + chrono::Duration::hours(24)).timestamp() as usize,
            iat: chrono::Utc::now().timestamp() as usize,
        };

        let secret = std::env::var("JWT_SECRET").unwrap_or_else(|_| "your-secret-key".to_string());
        
        match encode(
            &Header::default(),
            &claims,
            &EncodingKey::from_secret(secret.as_bytes()),
        ) {
            Ok(token) => HttpResponse::Ok().json(LoginResponse { token }),
            Err(_) => HttpResponse::InternalServerError().body("Failed to generate token"),
        }
    } else {
        HttpResponse::Unauthorized().body("Invalid credentials")
    }
}

// Protected endpoint example
#[get("/api/protected")]
pub async fn protected(req: HttpRequest) -> impl Responder {
    // Extract claims from request extensions (set by middleware)
    if let Some(claims) = req.extensions().get::<Claims>() {
        HttpResponse::Ok().body(format!("Hello, {}! This is a protected route.", claims.sub))
    } else {
        HttpResponse::Unauthorized().body("Unauthorized")
    }
}

// Public endpoint example
#[get("/api/public")]
pub async fn public() -> impl Responder {
    HttpResponse::Ok().body("This is a public route")
}