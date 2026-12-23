import Motor from '../models/Motor.js'
import createCrudRouter from './crudRouter.js'

export default createCrudRouter({
  Model: Motor,
  filters: ['status', 'plant'],
  searchFields: ['Motor_ID', 'name', 'location', 'plant'],
  businessKey: 'Motor_ID',
  put: true
})