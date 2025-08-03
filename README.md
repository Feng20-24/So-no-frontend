A vue + express app where i learn how to work with API, the data flow of model, view, controller.

Basic work: 
+ Backend: 
  + Database package:
    + Write the constant for connection
    + Function connecting the database
    + Function get the database (check if not connected)
    + Function close the database
    + Init the database (For SQL database, for fast production, recommend to write the command to drop all database then create later for easier database reload)

  + Model package: contain classes: user, customer, debt and transaction. Each contain: 
    + its own constructor 
    + a function to convert data from database sqlite columns to each object
    + basic query to take data from the database which are async function and return a promise: 
      + start with connecting with database through (getDb)
      + (sql, params, callbacks) with callbacks being (err, row)
      + if err -> reject(err)
      + resolve -> the id modified

  + Controller package: (connect model and router class, do data validation, pass data directly to the model function)

cleaning code - > 