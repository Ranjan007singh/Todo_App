import express from 'express'
import path from 'path'
import { MongoClient } from "mongodb";
import { ObjectId } from "mongodb";

const app = express();
const publicPath=path.resolve('public')

app.use(express.static(publicPath));

app.set("view engine",'ejs');


const dbName = "todo-project"
const collectionName = "tasks"
const url = "mongodb://localhost:27017"
const client = new MongoClient(url)

const connection = async () => {
  const connect = await client.connect();
  return await connect.db(dbName);
};


app.use(express.urlencoded({ extended: false }))

app.get("/" ,async(req,resp)=>{
    const db = await connection();
    const collection = db.collection(collectionName);
    const result= await collection.find().toArray();
    resp.render("taskList",{result})
})
app.get("/add" ,(req,resp)=>{
    resp.render("addTask")
})

app.post("/update" ,(req,resp)=>{
    resp.redirect("/")
})
app.post("/add" ,async(req,resp)=>{
    const db = await connection();
    const collection = db.collection(collectionName)
    const result = collection.insertOne(req.body)
    if(result){
       resp.redirect("/") 
    } else {
       resp.redirect("/") 
    }
    
})
app.get("/delete/:id", async (req, resp) => {
  const db = await connection();
  const collection = db.collection(collectionName);

  const result = await collection.deleteOne({
    _id: new ObjectId(req.params.id)
  });

  if (result) {
    resp.redirect("/");
  } else {
    resp.send("some error");
  }
});
app.get("/update/:id", async (req, resp) => {
  const db = await connection();
  const collection = db.collection(collectionName);

  const result = await collection.findOne({
    _id: new ObjectId(req.params.id)
  });

  if (result) {
    resp.render("updateTask",{result});
  } else {
    resp.send("some error");
  }
});
app.post("/update/:id", async (req, resp) => {

  const db = await connection();
  const collection = db.collection(collectionName);

  const filter = {
    _id: new ObjectId(req.params.id)
  };

  const updatedData = {
    $set: {
      title: req.body.title,
      description: req.body.description
    }
  };

  const result = await collection.updateOne(filter, updatedData);

  if (result) {
    resp.redirect("/");
  } else {
    resp.send("some error");
  }

});
app.listen(3200);