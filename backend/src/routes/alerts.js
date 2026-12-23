import Alert from '../models/Alert.js'
import createCrudRouter from './crudRouter.js'

export default createCrudRouter({
  Model: Alert,
  filters: ['motorId', 'severity', 'status'],
  searchFields: ['motorId', 'motorName', 'type', 'description']
})