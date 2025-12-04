use actix_web::{get, post, web, HttpRequest, HttpResponse, HttpMessage, Responder};
use serde::{Deserialize, Serialize};
use crate::middleware::auth::Claims;
use crate::db;
use sqlx::SqlitePool;

#[derive(Deserialize)]
pub struct ScoreBoardEntry {
    pub username: String,
    pub score: i32,
}

#[post("/api/submitScore")]
pub async fn submit_score(
    pool: web::Data<SqlitePool>,
    req: HttpRequest,
    score_data: web::Json<ScoreBoardEntry>
) -> impl Responder {
    if let Some(claims) = req.extensions().get::<Claims>() {
        match claims.sub.parse::<i64>() {
            Ok(user_id) => {
                match db::submit_score(pool.get_ref(), user_id, score_data.score).await {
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