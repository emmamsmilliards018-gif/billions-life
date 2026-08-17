const { data, saveData } = require("./database");

const engines = new Map();

const INTERVALS = {
  second: 1000,
  minute: 60 * 1000,
  hour: 60 * 60 * 1000
};

function createEngine({
  engineId,
  userId,
  amountBL,
  frequency
}) {
  if (!engineId || !userId || !amountBL || !INTERVALS[frequency]) {
    throw new Error("Paramètres du moteur invalides.");
  }

  const user = data.users.find(
    item => item.userId === String(userId)
  );

  if (!user) {
    throw new Error("Utilisateur introuvable.");
  }

  if (engines.has(engineId)) {
    throw new Error("Ce moteur existe déjà.");
  }

  const timer = setInterval(() => {
    user.balance_bl = Number(user.balance_bl) + Number(amountBL);

    data.transactions.push({
      id: "TX-" + Date.now(),
      userId: String(userId),
      type: "ENGINE_PRODUCTION",
      amount_bl: Number(amountBL),
      engine_id: engineId,
      frequency,
      created_at: new Date().toISOString()
    });

    saveData(data);

    console.log(
      `[Billions Engine] ${engineId} -> +${amountBL} BL pour ${userId}`
    );
  }, INTERVALS[frequency]);

  engines.set(engineId, {
    engineId,
    userId: String(userId),
    amountBL: Number(amountBL),
    frequency,
    started_at: new Date().toISOString(),
    timer
  });

  return {
    engineId,
    userId: String(userId),
    amountBL: Number(amountBL),
    frequency,
    status: "RUNNING"
  };
}

function stopEngine(engineId) {
  const engine = engines.get(engineId);

  if (!engine) {
    throw new Error("Moteur introuvable.");
  }

  clearInterval(engine.timer);
  engines.delete(engineId);

  return {
    engineId,
    status: "STOPPED"
  };
}

function listEngines() {
  return Array.from(engines.values()).map(engine => ({
    engineId: engine.engineId,
    userId: engine.userId,
    amountBL: engine.amountBL,
    frequency: engine.frequency,
    started_at: engine.started_at,
    status: "RUNNING"
  }));
}

module.exports = {
  createEngine,
  stopEngine,
  listEngines
};
