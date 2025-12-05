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

#[put("/scoreboard")]
pub async fn update_scoreboard(
    pool: web::Data<SqlitePool>,
    req: HttpRequest,
    score_data: web::Json<ScoreBoardEntry>
) -> impl Responder {
    if let Some(claims) = req.extensions().get::<Claims>() {
        match claims.sub.parse::<i64>() {
            Ok(id_score) => {
                match db::update_scoreboard(pool.get_ref(), id_score, score_data.score).await {
                    Ok(_) => HttpResponse::Ok().body("Score updated successfully"),
                    Err(e) => {
                        eprintln!("Failed to update score: {}", e);
                        HttpResponse::InternalServerError().body("Failed to update score")
                    }
                }
            }
            Err(_) => HttpResponse::Unauthorized().body("Invalid token")
        }
    } else {
        HttpResponse::Unauthorized().body("Unauthorized")
    }
    
}

#[delete("/scoreboard")]
pub async fn delete_scoreboard(
    pool: web::Data<SqlitePool>,
    req: HttpRequest,
) -> impl Responder {
    if let Some(claims) = req.extensions().get::<Claims>() {
        match claims.sub.parse::<i64>() {
            Ok(id_score) => {
                match db::delete_score(pool.get_ref(), id_score).await {
                    Ok(_) => HttpResponse::Ok().body("Score deleted successfully"),
                    Err(e) => {
                        eprintln!("Failed to delete score: {}", e);
                        HttpResponse::InternalServerError().body("Failed to delete score")
                    }
                }
            }
            Err(_) => HttpResponse::Unauthorized().body("Invalid token")
        }
    } else {
        HttpResponse::Unauthorized().body("Unauthorized")
    }
}