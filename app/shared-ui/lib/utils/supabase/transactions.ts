import { createClient } from './client'

export interface Transaction {
  id: number
  user_id: string
  type: 'spend' | 'earn' | 'transfer' | 'topup'
  amount: number
  description: string | null
  date: string
  time: string
  status: 'completed' | 'pending' | 'failed' | 'cancelled'
  created_at: string
  updated_at: string
}

export const transactionsService = {
  async getAllTransactions(): Promise<Transaction[]> {
    const supabase = createClient()
    
    try {
      const { data, error } = await supabase
        .rpc('get_all_transactions')

      if (error) {
        console.error('Error fetching all transactions:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Error in getAllTransactions:', error)
      return []
    }
  },

  // Fetch all transactions for the current user
  async getMyTransactions(): Promise<Transaction[]> {
    const supabase = createClient()
    
    try {
      const { data: transactions, error } = await supabase
        .from('my_transactions')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching transactions:', error)
        return []
      }

      return transactions || []
    } catch (error) {
      console.error('Error in getMyTransactions:', error)
      return []
    }
  },

  // Create a new transaction
  async createTransaction(
    type: Transaction['type'],
    amount: number,
    description: string,
    date: string,
    time: string,
    status: Transaction['status'] = 'pending'
  ): Promise<Transaction | null> {
    const supabase = createClient()
    
    try {
      const { data: transaction, error } = await supabase
        .rpc('create_transaction', {
          p_type: type,
          p_amount: amount,
          p_description: description,
          p_date: date,
          p_time: time,
          p_status: status
        })

      if (error) {
        console.error('Error creating transaction:', error)
        return null
      }

      return transaction
    } catch (error) {
      console.error('Error in createTransaction:', error)
      return null
    }
  },

  // Update transaction status
  async updateTransactionStatus(transactionId: number, status: Transaction['status']): Promise<boolean> {
    const supabase = createClient()
    
    try {
      const { data, error } = await supabase
        .rpc('update_transaction_status', {
          p_transaction_id: transactionId,
          p_status: status
        })

      if (error) {
        console.error('RPC update failed: ', error)
      }
      console.log(`RPC update successful for transaction ${transactionId}`)
      return true
    } catch (error) {
      console.error('Error in updateTransactionStatus:', error)
      return false
    }
  },

  // Get transaction by ID
  async getTransactionById(transactionId: number): Promise<Transaction | null> {
    const supabase = createClient()
    
    try {
      // Use the secure RPC function instead of direct table access
      const { data, error } = await supabase
        .rpc('get_transaction_by_id', { p_transaction_id: transactionId })
      if (error) {
        console.error('Error fetching transaction by ID (RPC):', error)
        return null
      }
      // The function returns a setof, so take the first result if present
      return data && data.length > 0 ? data[0] : null
    } catch (error) {
      console.error('Error in getTransactionById:', error)
      return null
    }
  },

  // Create a transaction for a specific user (for transfers)
  async createTransactionForUser(
    userId: string,
    type: Transaction['type'],
    amount: number,
    description: string,
    date: string,
    time: string,
    status: Transaction['status'] = 'completed'
  ): Promise<Transaction | null> {
    const supabase = createClient()
    
    try {
      // Use the database function instead of direct table access
      const { data: transaction, error } = await supabase
        .rpc('create_transaction_for_user', {
          p_user_id: userId,
          p_type: type,
          p_amount: amount,
          p_description: description,
          p_date: date,
          p_time: time,
          p_status: status
        })

      if (error) {
        console.error('Error creating transaction for user:', error)
        return null
      }

      return transaction
    } catch (error) {
      console.error('Error in createTransactionForUser:', error)
      return null
    }
  }
} 