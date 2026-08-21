require("dotenv").config();

const { faker } = require('@faker-js/faker');
const mysql = require("mysql2");
const express=require("express");
const app= express();
const path = require("path");
const methodOverride = require("method-override");
const { v4: uuidv4 } = require('uuid');


let port = 8080;

app.use(methodOverride("_method"));
app.use(express.urlencoded({extended: true}));
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"/views"));
app.use(express.static(path.join(__dirname,"public")));


const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    database: 'user',
    password: process.env.DB_PASSWORD
});

let getRandomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
}


app.listen(port,()=>{
  console.log("app is listening through port:",port);
});

//HOME ROUTE
app.get("/",(req,res)=>{
  let q = "SELECT count(*) FROM user";
  try{
    connection.query(q,(err,result)=>{
      if (err) throw err;
      let totalUser = result[0]['count(*)'];
      res.render("home.ejs",{totalUser});
    });
  }catch(err){
    console.log(err);
  }
})


//SHOW ROUTE
app.get("/user",(req,res)=>{
  let q = "SELECT * FROM user";
    try{
    connection.query(q,(err,result)=>{
      if (err) throw err;
      let users = result;
      res.render("show.ejs",{users});
    });
  }catch(err){
    console.log(err);
  }
})

//Edit Route
app.get("/user/:id/edit",(req,res)=>{
  let {id} = req.params
  let q = `SELECT * FROM user WHERE id = '${id}'`;
  try{
      connection.query(q,(err,result)=>{
        if (err) throw err;
        let user = result[0];
        console.log(user);
         res.render("edit.ejs",{user});
    })
  }catch(err){
    console.log(err);
  }
})


//Update (DB) Route
app.patch("/user/:id",(req,res)=>{
  let {username: newUsername,password:formPassword}=req.body;
  let {id} = req.params;
  let q = `SELECT * FROM user WHERE id = '${id}'`;
  try{
      connection.query(q,(err,result)=>{
        if (err) throw err;
        let user = result[0];
        if(formPassword!=user.password){
          res.send("Password entered is wrong try again...");
        }else{
          let q2= `UPDATE user SET username='${newUsername}' WHERE id='${id}'`;
          connection.query(q2,(err,result)=>{
            if (err) throw err;
            console.log(result);
            console.log("username updated!");
            res.redirect("/user");
          })
        }
    })
  }catch(err){
    console.log(err);
  }
})


//Add USER Route
app.get("/user/add",(req,res)=>{
  res.render("add.ejs");
})

app.post("/user/new",(req,res)=>{
  let {username,password,email} = req.body;
  let id = uuidv4();
  let q = `INSERT INTO user (id,username,email,password) VALUES ("${id}","${username}","${email}","${password}")`;
  try{
      connection.query(q,(err,result)=>{
        if (err) throw err;
        console.log(result);
        console.log("user added!");
        res.redirect("/user");
    })
  }catch(err){
    console.log(err);
  }
})


//Delete User Route
app.get("/user/:id/delete",(req,res)=>{
  let {id} = req.params;
  let q = `SELECT * FROM user WHERE id = '${id}'`;
  try{
      connection.query(q,(err,result)=>{
        if (err) throw err;
        let user = result[0];
        console.log(user);
        res.render("delete.ejs",{user});
    })
  }catch(err){
    console.log(err);
  }
})

app.delete("/user/:id",(req,res)=>{
  let {id} = req.params;
  let {password} = req.body;
  let q = `SELECT * FROM user WHERE id = '${id}'`;
  try{
      connection.query(q,(err,result)=>{
        if (err) throw err;
        let user = result[0];
        if(password!=user.password){
          res.send("WRONG PASSWORD");
        }else{
          let q2 = `DELETE FROM user WHERE id = '${id}'`;
          connection.query(q2,(err,result)=>{
            console.log(result);
            console.log("user deleted!")
            res.redirect("/user");
          })
        }
    })
  }catch(err){
    console.log(err);
  }
})