use sqlx::{SqlitePool, sqlite::SqlitePoolOptions};
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone, sqlx::FromRow)]
pub struct User {
    pub id: i64,
    pub username: String,
    #[serde(skip_serializing)]
    pub password_hash: String,
    pub created_at: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateUser {
    pub username: String,
    pub password: String,
}

pub async fn init_db() -> Result<SqlitePool, sqlx::Error> {
    // Create database file if it doesn't exist
    let database_url = std::env::var("DATABASE_URL")
        .unwrap_or_else(|_| "sqlite:/app/db/database.db".to_string());
    
    // Create connection pool
    let pool = SqlitePoolOptions::new()
        .max_connections(5)
        .connect(&database_url)
        .await?;
    
    // Run migrations - create users table
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        "#
    )
    .execute(&pool)
    .await?;
    
    println!("Database initialized successfully");
    Ok(pool)
}

// Create a new user
pub async fn create_user(pool: &SqlitePool, user: CreateUser) -> Result<User, sqlx::Error> {
    let password_hash = bcrypt::hash(&user.password, bcrypt::DEFAULT_COST)
        .map_err(|_| sqlx::Error::Protocol("Failed to hash password".into()))?;
    
    let result = sqlx::query(
        "INSERT INTO users (username, password_hash) VALUES (?, ?)"
    )
    .bind(&user.username)
    .bind(&password_hash)
    .execute(pool)
    .await?;
    
    let user_id = result.last_insert_rowid();
    
    get_user_by_id(pool, user_id).await
}

// Get user by ID
pub async fn get_user_by_id(pool: &SqlitePool, id: i64) -> Result<User, sqlx::Error> {
    sqlx::query_as::<_, User>(
        "SELECT id, username, password_hash, created_at FROM users WHERE id = ?"
    )
    .bind(id)
    .fetch_one(pool)
    .await
}

// Get user by username
pub async fn get_user_by_username(pool: &SqlitePool, username: &str) -> Result<User, sqlx::Error> {
    sqlx::query_as::<_, User>(
        "SELECT id, username, password_hash, created_at FROM users WHERE username = ?"
    )
    .bind(username)
    .fetch_one(pool)
    .await
}

// Verify user credentials
pub async fn verify_user(pool: &SqlitePool, username: &str, password: &str) -> Result<User, sqlx::Error> {
    let user = get_user_by_username(pool, username).await?;
    
    let is_valid = bcrypt::verify(password, &user.password_hash)
        .map_err(|_| sqlx::Error::Protocol("Password verification failed".into()))?;
    
    if is_valid {
        Ok(user)
    } else {
        Err(sqlx::Error::RowNotFound)
    }
}

// Get all users
pub async fn get_all_users(pool: &SqlitePool) -> Result<Vec<User>, sqlx::Error> {
    sqlx::query_as::<_, User>(
        "SELECT id, username, password_hash, created_at FROM users"
    )
    .fetch_all(pool)
    .await
}

// Delete user
pub async fn delete_user(pool: &SqlitePool, id: i64) -> Result<(), sqlx::Error> {
    sqlx::query("DELETE FROM users WHERE id = ?")
        .bind(id)
        .execute(pool)
        .await?;
    Ok(())
}
