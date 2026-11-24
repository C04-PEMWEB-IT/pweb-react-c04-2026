/**
 * Bentuk satu lowongan, sama untuk Remotive API dan fallback lokal.
 * Remotive mengirim `tags` yang dipakai sebagai `requiredSkills`.
 */
export interface JobListing {
  id: number
  title: string
  company_name: string
  category: string
  candidate_required_location: string
  salary: string
  tags: string[]
}
