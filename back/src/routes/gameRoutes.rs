use actix_web::{get, post, put, delete, web, HttpRequest, HttpResponse, HttpMessage, Responder};
use serde::Deserialize;
use crate::middleware::auth::Claims;
use crate::db;
use sqlx::SqlitePool;

#[derive(Deserialize)]
pub struct ScoreBoardEntry {
    pub username: String,
    pub score: i32,
}

#[post("/submitScore")]
pub async fn submit_score(
    pool: web::Data<SqlitePool>,
    req: HttpRequest,
    score_data: web::Json<ScoreBoardEntry>
) -> impl Responder {
    if let Some(claims) = req.extensions().get::<Claims>() {
        match claims.sub.parse::<i64>() {
            Ok(_username) => {
                match db::submit_score(pool.get_ref(), score_data.username.clone(), score_data.score).await {
                    Ok(_) => HttpResponse::Ok().body("Score submitted successfully"),
                    Err(e) => {
                        eprintln!("Failed to submit score: {}", e);
                        HttpResponse::InternalServerError().body("Failed to submit score")
                    }
                }
            }
            Err(_) => HttpResponse::Unauthorized().body("Invalid token")
        }
    } else {
        HttpResponse::Unauthorized().body("Unauthorized")
    }
}

#[get("/api/scoreboard")]
pub async fn get_scoreboard(
    pool: web::Data<SqlitePool>
) -> impl Responder {
    match db::get_scoreboard(pool.get_ref()).await {
        Ok(scores) => HttpResponse::Ok().json(scores),
        Err(e) => {
            eprintln!("Failed to fetch scoreboard: {}", e);
            HttpResponse::InternalServerError().body("Failed to fetch scoreboard")
        }
    }
}

#[put("/scoreboard/{id}")]
pub async fn update_scoreboard(
    pool: web::Data<SqlitePool>,
    req: HttpRequest,
    score_data: web::Json<ScoreBoardEntry>,
    path: web::Path<i64>
) -> impl Responder {
    if let Some(_claims) = req.extensions().get::<Claims>() {
        let score_id = path.into_inner();
        match db::update_scoreboard(pool.get_ref(), score_id, score_data.score, score_data.username.clone()).await {
            Ok(_) => HttpResponse::Ok().body("Score updated successfully"),
            Err(e) => {
                eprintln!("Failed to update score: {}", e);
                HttpResponse::InternalServerError().body("Failed to update score")
            }
        }
    } else {
        HttpResponse::Unauthorized().body("Unauthorized")
    }
    
}

#[delete("/scoreboard/{id}")]
pub async fn delete_scoreboard(
    pool: web::Data<SqlitePool>,
    req: HttpRequest,
    path: web::Path<i64>,
) -> impl Responder {
    if let Some(_claims) = req.extensions().get::<Claims>() {
        let score_id = path.into_inner();
        match db::delete_score(pool.get_ref(), score_id).await {
            Ok(_) => HttpResponse::Ok().body("Score deleted successfully"),
            Err(e) => {
                eprintln!("Failed to delete score: {}", e);
                HttpResponse::InternalServerError().body("Failed to delete score")
            }
        }
    } else {
        HttpResponse::Unauthorized().body("Unauthorized")
    }
}