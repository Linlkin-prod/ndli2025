use actix_web::{web, App, HttpServer};
use actix_files::Files;

mod middleware;
mod routes;
mod db;

use middleware::auth::Auth;
use routes::authRoutes::{login, register, public, protected, get_users, is_admin, update_progress};
use routes::gameRoutes::{submit_score, get_scoreboard, update_scoreboard, delete_scoreboard};

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    // Initialize database
    let pool = db::init_db().await.expect("Failed to initialize database");
    // Create an admin user if not exists
    db::create_admin_user(&pool, "admin", "password").await.expect("Failed to create admin user");
    
    let secret = std::env::var("JWT_SECRET").unwrap_or_else(|_| "your-secret-key".to_string());
    HttpServer::new(move || {
        App::new()
            .app_data(web::Data::new(pool.clone()))
            // Public routes
            .service(login)
            .service(register)
            .service(public)
            .service(get_scoreboard)
            // Protected routes with Auth middleware
            .service(
                web::scope("/api")
                    .wrap(Auth::new(secret.clone()))
                    .service(protected)
                    .service(get_users)
                    .service(is_admin)
                    .service(update_progress)
                    .service(submit_score)
                    .service(update_scoreboard)
                    .service(delete_scoreboard)
            )
            // Static files
            .service(Files::new("/", "./public").index_file("index.html"))
            .default_service(
                Files::new("/", "./public").index_file("index.html")
            )
    })
    .bind(("0.0.0.0", 8080))?
    .run()
    .await
}
