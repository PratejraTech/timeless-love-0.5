terraform {
  required_version = ">= 1.0"
  
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
  
  backend "gcs" {
    bucket = "timeless-love-terraform-state"
    prefix = "terraform/state"
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

# Enable required GCP APIs
resource "google_project_service" "storage" {
  service = "storage.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "run" {
  service = "run.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "cloudbuild" {
  service = "cloudbuild.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "secretmanager" {
  service = "secretmanager.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "cloudresourcemanager" {
  service = "cloudresourcemanager.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "iam" {
  service = "iam.googleapis.com"
  disable_on_destroy = false
}

# Main bucket for application media storage
resource "google_storage_bucket" "media_storage" {
  name          = "${var.project_id}-timeless-love-media"
  location      = var.region
  storage_class = "STANDARD"
  
  uniform_bucket_level_access = true
  
  versioning {
    enabled = true
  }
  
  lifecycle_rule {
    condition {
      age = 365
    }
    action {
      type          = "SetStorageClass"
      storage_class = "NEARLINE"
    }
  }
  
  cors {
    origin          = ["*"]
    method          = ["GET", "HEAD", "PUT", "POST", "DELETE"]
    response_header = ["*"]
    max_age_seconds = 3600
  }
}

# Terraform state bucket
resource "google_storage_bucket" "terraform_state" {
  name          = "timeless-love-terraform-state"
  location      = var.region
  storage_class = "STANDARD"
  
  uniform_bucket_level_access = true
  
  versioning {
    enabled = true
  }
}

# Service Account for Cloud Run and GCS access
resource "google_service_account" "app_service_account" {
  account_id   = "timeless-love-app"
  display_name = "Timeless Love Application Service Account"
  description  = "Service account for Timeless Love application with GCS and Secret Manager access"
}

# Grant storage admin to service account
resource "google_storage_bucket_iam_member" "storage_admin" {
  bucket = google_storage_bucket.media_storage.name
  role   = "roles/storage.objectAdmin"
  member = "serviceAccount:${google_service_account.app_service_account.email}"
}

# Grant secret accessor role
resource "google_project_iam_member" "secret_accessor" {
  project = var.project_id
  role    = "roles/secretmanager.secretAccessor"
  member  = "serviceAccount:${google_service_account.app_service_account.email}"
}

# Secrets in Secret Manager
resource "google_secret_manager_secret" "supabase_url" {
  secret_id = "supabase-url"
  
  replication {
    auto {}
  }
}

resource "google_secret_manager_secret" "supabase_anon_key" {
  secret_id = "supabase-anon-key"
  
  replication {
    auto {}
  }
}

resource "google_secret_manager_secret" "supabase_service_role_key" {
  secret_id = "supabase-service-role-key"
  
  replication {
    auto {}
  }
}

resource "google_secret_manager_secret" "pinecone_api_key" {
  secret_id = "pinecone-api-key"
  
  replication {
    auto {}
  }
}

resource "google_secret_manager_secret" "pinecone_environment" {
  secret_id = "pinecone-environment"
  
  replication {
    auto {}
  }
}

resource "google_secret_manager_secret" "pinecone_index_name" {
  secret_id = "pinecone-index-name"
  
  replication {
    auto {}
  }
}

resource "google_secret_manager_secret" "gcp_service_account_key" {
  secret_id = "gcp-service-account-key"
  
  replication {
    auto {}
  }
}

# MongoDB secrets
resource "google_secret_manager_secret" "mongodb_uri" {
  secret_id = "mongodb-uri"
  
  replication {
    auto {}
  }
}

resource "google_secret_manager_secret" "mongodb_database" {
  secret_id = "mongodb-database"
  
  replication {
    auto {}
  }
}

# Cloud Run service (placeholder - will be deployed via CI/CD)
resource "google_cloud_run_service" "backend" {
  name     = "timeless-love-backend"
  location = var.region
  
  template {
    spec {
      service_account_name = google_service_account.app_service_account.email
      
      containers {
        image = "gcr.io/${var.project_id}/timeless-love-backend:latest"
        
        env {
          name  = "GCP_PROJECT_ID"
          value = var.project_id
        }
        
        env {
          name  = "GCS_BUCKET_NAME"
          value = google_storage_bucket.media_storage.name
        }
        
        env {
          name = "SUPABASE_URL"
          value_from {
            secret_key_ref {
              name = google_secret_manager_secret.supabase_url.secret_id
              key  = "latest"
            }
          }
        }
        
        env {
          name = "SUPABASE_ANON_KEY"
          value_from {
            secret_key_ref {
              name = google_secret_manager_secret.supabase_anon_key.secret_id
              key  = "latest"
            }
          }
        }
        
        env {
          name = "SUPABASE_SERVICE_ROLE_KEY"
          value_from {
            secret_key_ref {
              name = google_secret_manager_secret.supabase_service_role_key.secret_id
              key  = "latest"
            }
          }
        }
        
        env {
          name = "PINECONE_API_KEY"
          value_from {
            secret_key_ref {
              name = google_secret_manager_secret.pinecone_api_key.secret_id
              key  = "latest"
            }
          }
        }
        
        env {
          name = "PINECONE_ENVIRONMENT"
          value_from {
            secret_key_ref {
              name = google_secret_manager_secret.pinecone_environment.secret_id
              key  = "latest"
            }
          }
        }
        
        env {
          name = "PINECONE_INDEX_NAME"
          value_from {
            secret_key_ref {
              name = google_secret_manager_secret.pinecone_index_name.secret_id
              key  = "latest"
            }
          }
        }
        
        env {
          name = "MONGODB_URI"
          value_from {
            secret_key_ref {
              name = google_secret_manager_secret.mongodb_uri.secret_id
              key  = "latest"
            }
          }
        }
        
        env {
          name = "MONGODB_DATABASE"
          value_from {
            secret_key_ref {
              name = google_secret_manager_secret.mongodb_database.secret_id
              key  = "latest"
            }
          }
        }
        
        resources {
          limits = {
            cpu    = "2"
            memory = "2Gi"
          }
        }
      }
    }
    
    metadata {
      annotations = {
        "autoscaling.knative.dev/maxScale" = "10"
        "autoscaling.knative.dev/minScale" = "1"
      }
    }
  }
  
  traffic {
    percent         = 100
    latest_revision = true
  }
  
  depends_on = [google_project_service.run]
}

# Allow unauthenticated access to Cloud Run (for public API)
resource "google_cloud_run_service_iam_member" "public_access" {
  service  = google_cloud_run_service.backend.name
  location = google_cloud_run_service.backend.location
  role     = "roles/run.invoker"
  member   = "allUsers"
}

# VPC for future expansion (optional but recommended)
resource "google_compute_network" "vpc" {
  name                    = "timeless-love-vpc"
  auto_create_subnetworks = false
}

resource "google_compute_subnetwork" "subnet" {
  name          = "timeless-love-subnet"
  ip_cidr_range = "10.0.0.0/24"
  region        = var.region
  network       = google_compute_network.vpc.id
}