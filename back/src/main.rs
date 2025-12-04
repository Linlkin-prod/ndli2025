use actix_web::{web, App, HttpServer};
use actix_files::Files;

mod middleware;
mod routes;

use middleware::auth::Auth;
use routes::authRoutes::{login, public, protected};

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    let secret = std::env::var("JWT_SECRET").unwrap_or_else(|_| "your-secret-key".to_string());
    
    HttpServer::new(move || {
        App::new()
            // Public routes
            .service(login)
            .service(public)
            // Protected routes with Auth middleware
            .service(
                web::scope("/api")
                    .wrap(Auth::new(secret.clone()))
                    .service(protected)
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

