import { createClient } from './client'

export type NewsTag = 'Event' | 'Policy' | 'Announcement'
export type NewsPriority = 'High' | 'Medium' | 'Low'
export type NewsStatus = 'draft' | 'published' | 'archived'

export interface NewsAttachment {
  id: string
  name: string
  url: string
  size: number
  type: string
}

export interface NewsItem {
  id: string
  title: string
  content: string
  tag: NewsTag
  priority: NewsPriority | null
  event_start_date: string | null
  event_end_date: string | null
  thumbnail_url: string | null
  attachment_url: string | null
  attachments?: NewsAttachment[]
  author_id: string | null
  author_name: string | null
  status: NewsStatus
  created_at: string
  updated_at: string
}

export interface CreateNewsData {
  title: string
  content: string
  tag: NewsTag
  priority?: NewsPriority
  event_start_date?: string
  event_end_date?: string
  thumbnail_url?: string
  attachment_url?: string
  attachments?: NewsAttachment[]
  status?: NewsStatus
}

export interface UpdateNewsData {
  title?: string
  content?: string
  tag?: NewsTag
  priority?: NewsPriority
  event_start_date?: string
  event_end_date?: string
  thumbnail_url?: string
  attachment_url?: string
  attachments?: NewsAttachment[]
  status?: NewsStatus
}

export interface NewsFilters {
  status?: NewsStatus
  tag?: NewsTag
  priority?: NewsPriority
  limit?: number
  offset?: number
  search?: string
}

export interface NewsListResponse {
  data: NewsItem[]
  count: number
}

export interface NewsStats {
  total: number
  published: number
  draft: number
  archived: number
  my_news: number
}

export const NewsApi = {
  /**
   * Create a new news item
   */
  async create(newsData: CreateNewsData): Promise<NewsItem> {
    const supabase = createClient()
    
    // Handle attachments - store as JSON string for backward compatibility
    let attachmentUrl = newsData.attachment_url || null
    if (newsData.attachments && newsData.attachments.length > 0) {
      attachmentUrl = JSON.stringify(newsData.attachments)
    }
    
    const { data, error } = await supabase.rpc('create_news', {
      p_title: newsData.title,
      p_content: newsData.content,
      p_tag: newsData.tag,
      p_priority: newsData.priority || null,
      p_event_start_date: newsData.event_start_date || null,
      p_event_end_date: newsData.event_end_date || null,
      p_thumbnail_url: newsData.thumbnail_url || null,
      p_attachment_url: attachmentUrl,
      p_status: newsData.status || 'draft'
    })
    
    if (error) throw error
    const result = data as NewsItem
    
    // Parse attachments back to array
    if (result.attachment_url) {
      try {
        const parsed = JSON.parse(result.attachment_url)
        if (Array.isArray(parsed)) {
          result.attachments = parsed
        }
      } catch {
        // If parsing fails, treat as single attachment URL for backward compatibility
        result.attachments = [{
          id: '1',
          name: 'Attachment',
          url: result.attachment_url,
          size: 0,
          type: 'application/octet-stream'
        }]
      }
    }
    
    return result
  },

  /**
   * Get a news item by ID
   */
  async getById(id: string): Promise<NewsItem> {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('get_news_by_id', {
      p_news_id: id
    })
    
    if (error) throw error
    const result = data as NewsItem
    
    // Parse attachments back to array
    if (result.attachment_url) {
      try {
        const parsed = JSON.parse(result.attachment_url)
        if (Array.isArray(parsed)) {
          result.attachments = parsed
        }
      } catch {
        // If parsing fails, treat as single attachment URL for backward compatibility
        result.attachments = [{
          id: '1',
          name: 'Attachment',
          url: result.attachment_url,
          size: 0,
          type: 'application/octet-stream'
        }]
      }
    }
    
    return result
  },

  /**
   * Get news list with optional filters
   */
  async getList(filters: NewsFilters = {}): Promise<NewsListResponse> {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('get_news', {
      p_status: filters.status || null,
      p_tag: filters.tag || null,
      p_priority: filters.priority || null,
      p_limit: filters.limit || 50,
      p_offset: filters.offset || 0,
      p_search: filters.search || null
    })
    
    if (error) throw error
    const result = data as NewsListResponse
    
    // Parse attachments for each news item
    if (result.data) {
      result.data = result.data.map(item => {
        if (item.attachment_url) {
          try {
            const parsed = JSON.parse(item.attachment_url)
            if (Array.isArray(parsed)) {
              item.attachments = parsed
            }
          } catch {
            // If parsing fails, treat as single attachment URL for backward compatibility
            item.attachments = [{
              id: '1',
              name: 'Attachment',
              url: item.attachment_url,
              size: 0,
              type: 'application/octet-stream'
            }]
          }
        }
        return item
      })
    }
    
    return result
  },

  /**
   * Update a news item
   */
  async update(id: string, updates: UpdateNewsData): Promise<NewsItem> {
    const supabase = createClient()
    
    // Handle attachments - store as JSON string for backward compatibility
    let attachmentUrl = updates.attachment_url || null
    if (updates.attachments && updates.attachments.length > 0) {
      attachmentUrl = JSON.stringify(updates.attachments)
    }
    
    const { data, error } = await supabase.rpc('update_news', {
      p_news_id: id,
      p_title: updates.title || null,
      p_content: updates.content || null,
      p_tag: updates.tag || null,
      p_priority: updates.priority || null,
      p_event_start_date: updates.event_start_date || null,
      p_event_end_date: updates.event_end_date || null,
      p_thumbnail_url: updates.thumbnail_url || null,
      p_attachment_url: attachmentUrl,
      p_status: updates.status || null
    })
    
    if (error) throw error
    const result = data as NewsItem
    
    // Parse attachments back to array
    if (result.attachment_url) {
      try {
        const parsed = JSON.parse(result.attachment_url)
        if (Array.isArray(parsed)) {
          result.attachments = parsed
        }
      } catch {
        // If parsing fails, treat as single attachment URL for backward compatibility
        result.attachments = [{
          id: '1',
          name: 'Attachment',
          url: result.attachment_url,
          size: 0,
          type: 'application/octet-stream'
        }]
      }
    }
    
    return result
  },

  /**
   * Delete a news item
   */
  async delete(id: string): Promise<{ id: string; title: string; status: string }> {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('delete_news', {
      p_news_id: id
    })
    
    if (error) throw error
    return data as { id: string; title: string; status: string }
  },

  /**
   * Get news statistics
   */
  async getStats(): Promise<NewsStats> {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('get_news_stats')
    
    if (error) throw error
    return data as NewsStats
  },

  /**
   * Upload thumbnail image to storage
   */
  async uploadThumbnail(file: File, fileName?: string): Promise<string> {
    const supabase = createClient()
    const fileExt = file.name.split('.').pop()
    const fileNameWithExt = fileName ? `${fileName}.${fileExt}` : `${Date.now()}.${fileExt}`
    const filePath = `news/images/${fileNameWithExt}`

    // Validate file type
    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'image/tiff', 'image/svg+xml']
    if (!allowedImageTypes.includes(file.type)) {
      throw new Error(`File type ${file.type} is not supported. Allowed types: ${allowedImageTypes.join(', ')}`)
    }

    const { data, error } = await supabase.storage
      .from('hrm-news-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) throw error

    const { data: { publicUrl } } = supabase.storage
      .from('hrm-news-images')
      .getPublicUrl(filePath)

    return publicUrl
  },

  /**
   * Upload attachment file to storage
   */
  async uploadAttachment(file: File, fileName?: string): Promise<string> {
    const supabase = createClient()
    const fileExt = file.name.split('.').pop()
    const fileNameWithExt = fileName ? `${fileName}.${fileExt}` : `${Date.now()}.${fileExt}`
    const filePath = `news/files/${fileNameWithExt}`

    // Validate file type
    const allowedFileTypes = [
      'application/pdf', 
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
      'text/plain',
      'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'image/tiff', 'image/svg+xml',
      'video/mp4', 'video/webm', 'video/avi',
      'audio/mpeg', 'audio/wav', 'audio/ogg'
    ]
    if (!allowedFileTypes.includes(file.type)) {
      throw new Error(`File type ${file.type} is not supported. Allowed types: ${allowedFileTypes.join(', ')}`)
    }

    const { data, error } = await supabase.storage
      .from('hrm-news-files')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) throw error

    const { data: { publicUrl } } = supabase.storage
      .from('hrm-news-files')
      .getPublicUrl(filePath)

    return publicUrl
  },

  /**
   * Upload multiple attachment files to storage
   */
  async uploadMultipleAttachments(files: File[]): Promise<NewsAttachment[]> {
    const attachments: NewsAttachment[] = []
    
    for (const file of files) {
      try {
        const url = await this.uploadAttachment(file)
        attachments.push({
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: file.name,
          url: url,
          size: file.size,
          type: file.type
        })
      } catch (error) {
        console.error(`Failed to upload ${file.name}:`, error)
        throw error
      }
    }
    
    return attachments
  },

  /**
   * Delete thumbnail image from storage
   */
  async deleteThumbnail(fileUrl: string): Promise<void> {
    const supabase = createClient()
    const filePath = fileUrl.split('/').slice(-2).join('/') // Extract path from URL
    
    const { error } = await supabase.storage
      .from('hrm-news-images')
      .remove([filePath])

    if (error) throw error
  },

  /**
   * Delete attachment file from storage
   */
  async deleteAttachment(fileUrl: string): Promise<void> {
    const supabase = createClient()
    const filePath = fileUrl.split('/').slice(-2).join('/') // Extract path from URL
    
    const { error } = await supabase.storage
      .from('hrm-news-files')
      .remove([filePath])

    if (error) throw error
  },

  /**
   * Delete multiple attachment files from storage
   */
  async deleteMultipleAttachments(attachments: NewsAttachment[]): Promise<void> {
    for (const attachment of attachments) {
      try {
        await this.deleteAttachment(attachment.url)
      } catch (error) {
        console.error(`Failed to delete ${attachment.name}:`, error)
        // Continue with other deletions even if one fails
      }
    }
  },

  /**
   * Get published news for public display
   */
  async getPublishedNews(limit: number = 10): Promise<NewsItem[]> {
    const response = await this.getList({
      status: 'published',
      limit,
      offset: 0
    })
    return response.data
  },

  /**
   * Get news by tag
   */
  async getNewsByTag(tag: NewsTag, limit: number = 20): Promise<NewsItem[]> {
    const response = await this.getList({
      tag,
      status: 'published',
      limit,
      offset: 0
    })
    return response.data
  },

  /**
   * Search news by title and content
   */
  async searchNews(searchTerm: string, limit: number = 20): Promise<NewsItem[]> {
    const response = await this.getList({
      search: searchTerm,
      status: 'published',
      limit,
      offset: 0
    })
    return response.data
  },

  /**
   * Get my news (news created by current user)
   */
  async getMyNews(limit: number = 20): Promise<NewsItem[]> {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const userId = user?.id
    
    const response = await this.getList({
      limit,
      offset: 0
    })
    // Filter to only show user's own news
    return response.data.filter(news => news.author_id === userId)
  },

  /**
   * Publish a draft news item
   */
  async publish(id: string): Promise<NewsItem> {
    return this.update(id, { status: 'published' })
  },

  /**
   * Archive a published news item
   */
  async archive(id: string): Promise<NewsItem> {
    return this.update(id, { status: 'archived' })
  },

  /**
   * Unarchive an archived news item (back to draft)
   */
  async unarchive(id: string): Promise<NewsItem> {
    return this.update(id, { status: 'draft' })
  }
} 