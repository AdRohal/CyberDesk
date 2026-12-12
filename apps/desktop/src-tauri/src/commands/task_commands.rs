use crate::models::{EndResult, EndTarget, TaskSnapshot};
use crate::services::task_service::TaskService;
use crate::AppResult;
use tauri::{command, State};

/// Running processes and Windows services, with CPU and memory use.
#[command]
pub async fn get_task_snapshot(service: State<'_, TaskService>) -> AppResult<TaskSnapshot> {
    let service = service.inner().clone();
    tokio::task::spawn_blocking(move || service.snapshot())
        .await
        .map_err(|e| crate::errors::AppError::Internal(e.to_string()))?
}

/// Ends the given processes. Protected and changed processes are skipped and reported.
#[command]
pub async fn end_processes(
    service: State<'_, TaskService>,
    targets: Vec<EndTarget>,
) -> AppResult<Vec<EndResult>> {
    let service = service.inner().clone();
    tokio::task::spawn_blocking(move || service.end_processes(targets))
        .await
        .map_err(|e| crate::errors::AppError::Internal(e.to_string()))?
}
