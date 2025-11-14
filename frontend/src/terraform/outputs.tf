output "media_bucket_name" {
  description = "Name of the GCS bucket for media storage"
  value       = google_storage_bucket.media_storage.name
}

output "service_account_email" {
  description = "Email of the application service account"
  value       = google_service_account.app_service_account.email
}

output "cloud_run_url" {
  description = "URL of the Cloud Run service"
  value       = google_cloud_run_service.backend.status[0].url
}

output "project_id" {
  description = "GCP Project ID"
  value       = var.project_id
}

output "region" {
  description = "GCP Region"
  value       = var.region
}
