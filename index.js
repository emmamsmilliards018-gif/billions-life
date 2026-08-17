const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();

const PORT = 3000;
const BL_VALUE = 2500;

app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

const DB_FILE = path.join(
    __dirname,
    "billions-life-data.json"
);


/* =====================================================
   DATABASE
===================================================== */

function loadDB(){

    try{

        if(!fs.existsSync(DB_FILE)){

            return {
                users: {},
                transactions: [],
                withdrawals: []
            };

        }

        return JSON.parse(
            fs.readFileSync(DB_FILE, "utf8")
        );

    }catch(error){

        console.error(
            "Erreur lecture database:",
            error
        );

        return {
            users: {},
            transactions: [],
            withdrawals: []
        };

    }

}


function saveDB(db){

    fs.writeFileSync(
        DB_FILE,
        JSON.stringify(db, null, 2)
    );

}


let db = loadDB();


/* =====================================================
   HOME
===================================================== */

app.get("/", (req, res)=>{
    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});


/* =====================================================
   CREATE USER
===================================================== */

app.post("/api/users", (req, res)=>{

    const {
        userId
    } = req.body;

    if(!userId){

        return res.status(400).json({

            success:false,

            message:
                "userId obligatoire"

        });

    }


    if(db.users[userId]){

        return res.json({

            success:true,

            message:
                "Utilisateur déjà existant",

            user:
                db.users[userId]

        });

    }


    const user = {

        userId,

        balance_bl:0,

        reserve_bl:0,

        created_at:
            new Date().toISOString()

    };


    db.users[userId] = user;

    saveDB(db);


    res.json({

        success:true,

        user

    });

});


/* =====================================================
   GET USER
===================================================== */

app.get(
    "/api/users/:userId",
    (req,res)=>{

        const userId =
            req.params.userId;

        const user =
            db.users[userId];


        if(!user){

            return res.status(404).json({

                success:false,

                message:
                    "Utilisateur introuvable"

            });

        }


        res.json({

            success:true,

            user

        });

    }
);


/* =====================================================
   ADD BL
===================================================== */

app.post("/api/bl/add", (req,res)=>{

    const {
        userId,
        amountFC
    } = req.body;


    if(!userId || amountFC === undefined){

        return res.status(400).json({

            success:false,

            message:
                "userId et amountFC sont obligatoires"

        });

    }


    const user =
        db.users[userId];


    if(!user){

        return res.status(404).json({

            success:false,

            message:
                "Utilisateur introuvable"

        });

    }


    const numericFC =
        Number(amountFC);


    if(
        !Number.isFinite(numericFC) ||
        numericFC <= 0
    ){

        return res.status(400).json({

            success:false,

            message:
                "Montant invalide"

        });

    }


    const units =
        numericFC / BL_VALUE;


    user.balance_bl += units;


    const transaction = {

        id:
            "TX-" +
            Date.now(),

        userId,

        type:
            "BL_ADD",

        amountFC:
            numericFC,

        amountBL:
            units,

        created_at:
            new Date().toISOString()

    };


    db.transactions.push(
        transaction
    );


    saveDB(db);


    res.json({

        success:true,

        user,

        transaction

    });

});


/* =====================================================
   TRANSACTIONS
===================================================== */

app.get(
    "/api/transactions/:userId",
    (req,res)=>{

        const userId =
            req.params.userId;


        const transactions =
            db.transactions.filter(
                transaction =>
                    transaction.userId === userId
            );


        res.json({

            success:true,

            count:
                transactions.length,

            transactions

        });

    }
);


/* =====================================================
   WITHDRAWALS
===================================================== */

app.get(
    "/api/withdrawals/:userId",
    (req,res)=>{

        const userId =
            req.params.userId;


        const withdrawals =
            db.withdrawals.filter(
                withdrawal =>
                    withdrawal.userId === userId
            );


        res.json({

            success:true,

            count:
                withdrawals.length,

            withdrawals

        });

    }
);


/* =====================================================
   REQUEST WITHDRAWAL
===================================================== */

app.post(
    "/api/withdrawals",
    (req,res)=>{

        const {
            userId,
            amount,
            currency,
            network,
            phone
        } = req.body;


        if(
            !userId ||
            !amount ||
            !network ||
            !phone
        ){

            return res.status(400).json({

                success:false,

                message:
                    "Informations de retrait incomplètes"

            });

        }


        const user =
            db.users[userId];


        if(!user){

            return res.status(404).json({

                success:false,

                message:
                    "Utilisateur introuvable"

            });

        }


        const withdrawal = {

            withdrawal_id:
                "WD-" +
                Date.now(),

            userId,

            amount:
                Number(amount),

            currency:
                currency || "CDF",

            network,

            phone,

            status:
                "PENDING",

            created_at:
                new Date().toISOString()

        };


        db.withdrawals.push(
            withdrawal
        );


        db.transactions.push({

            id:
                "TX-" +
                Date.now(),

            userId,

            type:
                "WITHDRAWAL_REQUEST",

            amount:
                Number(amount),

            currency:
                currency || "CDF",

            network,

            phone,

            created_at:
                new Date().toISOString()

        });


        saveDB(db);


        res.json({

            success:true,

            withdrawal

        });

    }
);


/* =====================================================
   404
===================================================== */

app.use((req,res)=>{

    res.status(404).json({

        success:false,

        message:
            "Route introuvable",

        path:
            req.originalUrl

    });

});


/* =====================================================
   START SERVER
===================================================== */

app.listen(
    PORT,
    "0.0.0.0",
    ()=>{

        console.log(
            "======================================"
        );

        console.log(
            " BILLIONS LIFE API"
        );

        console.log(
            " Serveur démarré sur le port " +
            PORT
        );

        console.log(
            "======================================"
        );

    }
);
