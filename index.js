const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
const port = 5000;

app.use(express.json());
app.use(cors());

// const uri =
//   "mongodb+srv://my_next:1o8BfEs1nIfhH5nb@cluster0.d2halvx.mongodb.net/?appName=Cluster0";
// const uri = process.env.MONGODB_URI;
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.d2halvx.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
async function run() {
  try {
    // await client.connect();
    const my_next_flowers = client.db("my_next_flowers");
    const flowersCollection = my_next_flowers.collection("flowers");

    app.post("/add-flowers", async (req, res) => {
      const flower = req.body;
      const result = await flowersCollection.insertOne(flower);
      res.send(result);
    });
    app.get("/flowers", async (req, res) => {
      const result = await flowersCollection
        .find()
        .sort({ rating: -1 })
        .limit(6)
        .toArray();
      res.send(result);
    });
    app.get("/latest-flowers", async (req, res) => {
      const result = await flowersCollection
        .find()
        .sort({ createdAt: -1 })
        .limit(6)
        .toArray();
      res.send(result);
    });
    app.get("/all-flowers", async (req, res) => {
      const result = await flowersCollection.find().toArray();
      res.send(result);
    });
    app.get("/my-flowers", async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query.sellerEmail = email;
      }
      const result = await flowersCollection.find(query).toArray();
      res.send(result);
    });
    app.patch("/my-flower/:id", async (req, res) => {
      const { id } = req.params;
      const updatedData = req.body;
      const query = { _id: new ObjectId(id) };
      const update = {
        $set: {
          ...updatedData,
        },
      };
      const result = await flowersCollection.updateOne(query, update);
      res.send(result);
    });

    app.delete("/my-flower/:id", async (req, res) => {
      const { id } = req.params;
      const query = { _id: new ObjectId(id) };
      const result = await flowersCollection.deleteOne(query);
      res.send(result);
    });

    app.get("/flowers/:id", async (req, res) => {
      const { id } = req.params;
      const query = { _id: new ObjectId(id) };
      const result = await flowersCollection.findOne(query);
      res.send(result);
    });

    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
