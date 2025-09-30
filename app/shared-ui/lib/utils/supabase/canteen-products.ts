import { createClient } from './client'

export interface CanteenProduct {
  id: number
  barcode?: string | null
  name: string
  description?: string | null
  image_url?: string | null
  price_sm_rewards: number
  stock_quantity: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export const canteenProductsService = {
  // Fetch all active products
  async getAllProducts(): Promise<CanteenProduct[]> {
    const supabase = createClient()
    
    const { data, error } = await supabase
      .from('canteen_products')
      .select('*')
      // .eq('is_active', true)
      .order('name')
    
    if (error) {
      console.error('Error fetching products:', error)
      throw error
    }
    
    return data || []
  },

  // Fetch a single product by ID
  async getProductById(id: number): Promise<CanteenProduct | null> {
    const supabase = createClient()
    
    const { data, error } = await supabase
      .from('canteen_products')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .single()
    
    if (error) {
      console.error('Error fetching product:', error)
      return null
    }
    
    return data
  },

  // Fetch product by barcode
  async getProductByBarcode(barcode: string): Promise<CanteenProduct | null> {
    const supabase = createClient()
    
    const { data, error } = await supabase
      .from('canteen_products')
      .select('*')
      .eq('barcode', barcode)
      .eq('is_active', true)
      .single()
    
    if (error) {
      console.error('Error fetching product by barcode:', error)
      return null
    }
    
    return data
  },

  // Fetch products by QR code (legacy support)
  async getProductByQR(qrData: string): Promise<CanteenProduct | null> {
    try {
      // First try to parse as barcode (direct lookup)
      const productByBarcode = await this.getProductByBarcode(qrData)
      if (productByBarcode) {
        return productByBarcode
      }
      
      // Fallback to QR code parsing (legacy format)
      const productId = this.parseQRCode(qrData)
      if (!productId) return null
      
      return await this.getProductById(productId)
    } catch (error) {
      console.error('Error parsing QR/barcode:', error)
      return null
    }
  },

  // Parse QR code data to extract product ID (legacy support)
  parseQRCode(qrData: string): number | null {
    try {
      // Assuming QR format: "product:{id}:{name}:{price}"
      const parts = qrData.split(':')
      if (parts[0] === 'product' && parts[1]) {
        return parseInt(parts[1])
      }
      return null
    } catch {
      return null
    }
  },

  // Generate QR code data for a product (legacy support)
  generateProductQR(product: CanteenProduct): string {
    return `product:${product.id}:${product.name}:${product.price_sm_rewards}`
  },

  // Generate barcode data for a product
  generateProductBarcode(product: CanteenProduct): string {
    return product.barcode || `product:${product.id}:${product.name}:${product.price_sm_rewards}`
  },

  // Create a new product
  async createProduct(productData: Omit<CanteenProduct, 'id' | 'created_at' | 'updated_at'>): Promise<CanteenProduct | null> {
    const supabase = createClient()
    
    try {
      const { data: product, error } = await supabase
        .from('canteen_products')
        .insert([productData])
        .select()
        .single()

      if (error) {
        console.error('Error creating product:', error)
        return null
      }

      return product
    } catch (error) {
      console.error('Error in createProduct:', error)
      return null
    }
  },

  // Update an existing product
  async updateProduct(id: number, updates: Partial<Omit<CanteenProduct, 'id' | 'created_at' | 'updated_at'>>): Promise<CanteenProduct | null> {
    const supabase = createClient()
    
    try {
      const { data: product, error } = await supabase
        .from('canteen_products')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Error updating product:', error)
        return null
      }

      return product
    } catch (error) {
      console.error('Error in updateProduct:', error)
      return null
    }
  },

  // Delete a product (soft delete by setting is_active to false)
  async deleteProduct(id: number): Promise<boolean> {
    const supabase = createClient()
    
    try {
      const { error } = await supabase
        .from('canteen_products')
        .update({ is_active: false })
        .eq('id', id)

      if (error) {
        console.error('Error deleting product:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error in deleteProduct:', error)
      return false
    }
  },

  // Hard delete a product (permanently remove from database)
  async hardDeleteProduct(id: number): Promise<boolean> {
    const supabase = createClient()
    
    try {
      const { error } = await supabase
        .from('canteen_products')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error hard deleting product:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error in hardDeleteProduct:', error)
      return false
    }
  }
} 