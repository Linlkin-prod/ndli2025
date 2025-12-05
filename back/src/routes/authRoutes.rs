use actix_web::{get, post, put, web, HttpRequest, HttpResponse, HttpMessage, Responder};
use jsonwebtoken::{encode, EncodingKey, Header};
use serde::{Deserialize, Serialize};
use crate::middleware::auth::Claims;
use crate::db::{self, CreateUser};
use sqlx::SqlitePool;

// login request
#[derive(Deserialize)]
pub struct LoginRequest {
    pub username: String,
    pub password: String,
}

// login response
#[derive(Serialize)]
pub struct LoginResponse {
    pub token: String,
    pub user: UserResponse,
}

#[derive(Serialize)]
pub struct UserResponse {
    pub id: i64,
    pub username: String,
    pub progress: i32,
}

// Register endpoint
#[post("/api/register")]
pub async fn register(
    pool: web::Data<SqlitePool>,
    user_data: web::Json<CreateUser>
) -> impl Responder {
    match db::create_user(pool.get_ref(), user_data.into_inner()).await {
        Ok(user) => HttpResponse::Created().json(UserResponse {
            id: user.id,
            username: user.username,
            progress: user.progress,
        }),
        Err(e) => {
            eprintln!("Failed to create user: {}", e);
            HttpResponse::BadRequest().body("Failed to create user. Username may already exist.")
        }
    }
}

// Login endpoint - generates JWT token
#[post("/api/login")]
pub async fn login(
    pool: web::Data<SqlitePool>,
    credentials: web::Json<LoginRequest>
) -> impl Responder {
    match db::verify_user(pool.get_ref(), &credentials.username, &credentials.password).await {
        Ok(user) => {
            let claims = Claims {
                sub: user.id.to_string(),
                exp: (chrono::Utc::now() + chrono::Duration::hours(24)).timestamp() as usize,
                iat: chrono::Utc::now().timestamp() as usize,
            };

            let secret = std::env::var("JWT_SECRET").unwrap_or_else(|_| "your-secret-key".to_string());
            
            match encode(
                &Header::default(),
                &claims,
                &EncodingKey::from_secret(secret.as_bytes()),
            ) {
                Ok(token) => HttpResponse::Ok().json(LoginResponse { 
                    token,
                    user: UserResponse {
                        id: user.id,
                        username: user.username,
                        progress: user.progress,
                    }
                }),
                Err(_) => HttpResponse::InternalServerError().body("Failed to generate token"),
            }
        }
        Err(_) => HttpResponse::Unauthorized().body("Invalid credentials")
    }
}

// Protected endpoint example
#[get("/protected")]
pub async fn protected(
    pool: web::Data<SqlitePool>,
    req: HttpRequest
) -> impl Responder {
    // Extract claims from request extensions (set by middleware)
    if let Some(claims) = req.extensions().get::<Claims>() {
        // Get user from database using ID from token
        match claims.sub.parse::<i64>() {
            Ok(user_id) => {
                match db::get_user_by_id(pool.get_ref(), user_id).await {
                    Ok(user) => HttpResponse::Ok().json(UserResponse {
                        id: user.id,
                        username: user.username,
                        progress: user.progress,
                    }),
                    Err(_) => HttpResponse::NotFound().body("User not found")
                }
            }
            Err(_) => HttpResponse::Unauthorized().body("Invalid token")
        }
    } else {
        HttpResponse::Unauthorized().body("Unauthorized")
    }
}

// Get all users (protected)
#[get("/users")]
pub async fn get_users(pool: web::Data<SqlitePool>) -> impl Responder {
    match db::get_all_users(pool.get_ref()).await {
        Ok(users) => {
            let response: Vec<UserResponse> = users.into_iter().map(|u| UserResponse {
                id: u.id,
                username: u.username,
                progress: u.progress,
            }).collect();
            HttpResponse::Ok().json(response)
        }
        Err(e) => {
            eprintln!("Failed to fetch users: {}", e);
            HttpResponse::InternalServerError().body("Failed to fetch users")
        }
    }
}

// Public endpoint example
#[get("/api/public")]
pub async fn public() -> impl Responder {
    HttpResponse::Ok().body("This is a public route")
}

#[put("/api/update_progress")]
pub async fn update_progress(
    pool: web::Data<SqlitePool>,
    req: HttpRequest,
    progress_data: web::Json<i32>
) -> impl Responder {
    if let Some(claims) = req.extensions().get::<Claims>() {
        match claims.sub.parse::<i64>() {
            Ok(user_id) => {
                match db::update_user_progress(pool.get_ref(), user_id, *progress_data).await {
                    Ok(_) => HttpResponse::Ok().body("Progress updated successfully"),
                    Err(e) => {
                        eprintln!("Failed to update progress: {}", e);
                        HttpResponse::InternalServerError().body("Failed to update progress")
                    }
                }
            }
            Err(_) => HttpResponse::Unauthorized().body("Invalid token")
        }
    } else {
        HttpResponse::Unauthorized().body("Unauthorized")
    }
}

// Verify if user is admin (protected)
#[get("/api/is_admin")]
pub async fn is_admin(
    pool: web::Data<SqlitePool>,
    req: HttpRequest
) -> impl Responder {
    if let Some(claims) = req.extensions().get::<Claims>() {
        match claims.sub.parse::<i64>() {
            Ok(user_id) => {
                match db::get_user_by_id(pool.get_ref(), user_id).await {
                    Ok(user) => {
                        if user.is_admin {
                            HttpResponse::Ok().body("User is an admin")
                        } else {
                            HttpResponse::Forbidden().body("User is not an admin")
                        }
                    }
                    Err(_) => HttpResponse::NotFound().body("User not found")
                }
            }
            Err(_) => HttpResponse::Unauthorized().body("Invalid token")
        }
    } else {
        HttpResponse::Unauthorized().body("Unauthorized")
    }
}