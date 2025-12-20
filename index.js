import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { MongoClient, ServerApiVersion, ObjectId } from "mongodb";

dotenv.config();

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const uri = process.env.MONGO_URI;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get("/", (req, res) => {
  res.send("Hello Worldsdssd!");
});

async function run() {
  try {
    await client.connect();
    const db = client.db("CityIssue");
    const userIssueCollection = db.collection("issue");
    const userRoleCollection = db.collection("user");

    //Issue create
    app.post("/issue", async (req, res) => {
      const newIssue = req.body;
      const result = await userIssueCollection.insertOne(newIssue);
      res.send(result);
    });

    //Issue get all
    app.get("/issue", async (req, res) => {
      const findAll = userIssueCollection.find();
      const result = await findAll.toArray();
      res.send(result);
    });

    //Issue single get
    app.get("/issue/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await userIssueCollection.findOne(query);
      res.send(result);
    });

    //Issue delete
    app.delete("/issue/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await userIssueCollection.deleteOne(query);
      res.send(result);
    });

    //Issue update
    app.patch("/issue/:id", async (req, res) => {
      const id = req.params.id;
      const updateIssue = req.body;
      const query = { _d: new ObjectId(id) };
      const update = {
        $set: updateIssue,
      };
      const result = await userIssueCollection.updateOne(query, update);
    });

    // user Create
    app.post("/user", async (req, res) => {
      const newUser = req.body;
      newUser.role = "citizen";
      newUser.createdAt = new Date();
      const email = newUser.email;
      const userExists = await userRoleCollection.findOne({ email });
      if (userExists) {
        return res.send({ message: "user Exists" });
      }
      const result = await userRoleCollection.insertOne(newUser);
      res.send(result);
    });

    // get single user
    app.get("/user", async (req, res) => {
      const email = req.query.email;
      const result = await userRoleCollection.findOne({ email });
      res.send(result);
    });

    //////////////
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
