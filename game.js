(function () {
  const STORAGE_KEY = "pethold-vs-orcstorm-save-v1";
  const canvas = document.getElementById("battlefield");
  const ctx = canvas.getContext("2d");

  const dom = {
    goldValue: document.getElementById("goldValue"),
    incomeValue: document.getElementById("incomeValue"),
    territoryValue: document.getElementById("territoryValue"),
    plotsValue: document.getElementById("plotsValue"),
    rescuedValue: document.getElementById("rescuedValue"),
    progressValue: document.getElementById("progressValue"),
    waveValue: document.getElementById("waveValue"),
    energyValue: document.getElementById("energyValue"),
    buildMenu: document.getElementById("buildMenu"),
    plotGrid: document.getElementById("plotGrid"),
    buildingDetails: document.getElementById("buildingDetails"),
    stageList: document.getElementById("stageList"),
    lanePicker: document.getElementById("lanePicker"),
    unitBar: document.getElementById("unitBar"),
    objectiveCard: document.getElementById("objectiveCard"),
    unitRoster: document.getElementById("unitRoster"),
    eventLog: document.getElementById("eventLog"),
    villageHint: document.getElementById("villageHint"),
    raidHint: document.getElementById("raidHint"),
    raidButton: document.getElementById("raidButton"),
    resetButton: document.getElementById("resetButton"),
  };

  const buildingCatalog = {
    berryFarm: {
      name: "Berry Farm",
      icon: "BF",
      cost: 55,
      description: "Increases your gold flow by 2 per second for each level.",
      effectText: "+2 gold / sec",
      income: 2,
      upgradeScale: 0.8,
      sellRatio: 0.65,
      requiredTerritory: 0,
    },
    trainingRing: {
      name: "Training Ring",
      icon: "TR",
      cost: 75,
      description: "Raises the active pet cap on the frontline by 1 per level.",
      effectText: "+1 frontline cap",
      allyCap: 1,
      upgradeScale: 0.85,
      sellRatio: 0.65,
      requiredTerritory: 0,
    },
    kennel: {
      name: "Kennel",
      icon: "KN",
      cost: 95,
      description: "Unlocks raid dogs and lowers their command cost.",
      effectText: "Unlock Dog",
      dogDiscount: 1,
      unlocks: ["dog"],
      upgradeScale: 0.9,
      sellRatio: 0.65,
      requiredTerritory: 0,
    },
    shellForge: {
      name: "Shell Forge",
      icon: "SF",
      cost: 120,
      description: "Unlocks heavily armored turtles for the lane you choose.",
      effectText: "Unlock Turtle",
      unlocks: ["turtle"],
      upgradeScale: 0.95,
      sellRatio: 0.65,
      requiredTerritory: 1,
    },
    bearLodge: {
      name: "Bear Lodge",
      icon: "BL",
      cost: 150,
      description: "Unlocks heavy bears that smash through orc camps.",
      effectText: "Unlock Bear",
      unlocks: ["bear"],
      upgradeScale: 1,
      sellRatio: 0.65,
      requiredTerritory: 2,
    },
    bannerTower: {
      name: "Banner Tower",
      icon: "BT",
      cost: 135,
      description: "Strengthens the fort and gives all pets +8% damage per level.",
      effectText: "+18 fort hp, +8% damage",
      fortHpBonus: 18,
      damageBonus: 0.08,
      upgradeScale: 1,
      sellRatio: 0.65,
      requiredTerritory: 1,
    },
  };

  const unitCatalog = {
    cat: {
      name: "Cat Scout",
      short: "CAT",
      energyCost: 3,
      hp: 28,
      damage: 8,
      speed: 72,
      range: 28,
      cooldown: 0.8,
      size: 13,
      color: "#86c8ff",
      description: "Fast, cheap, and great for early pressure.",
      unlockText: "Available from the start.",
    },
    dog: {
      name: "Dog Raider",
      short: "DOG",
      energyCost: 5,
      hp: 44,
      damage: 14,
      speed: 92,
      range: 26,
      cooldown: 0.9,
      size: 15,
      color: "#7ce1a9",
      description: "Long sprint and steady lane damage.",
      unlockText: "Requires Kennel.",
    },
    turtle: {
      name: "Turtle Tank",
      short: "TUR",
      energyCost: 6,
      hp: 92,
      damage: 10,
      speed: 42,
      range: 26,
      cooldown: 1.1,
      size: 18,
      color: "#9bd2c6",
      description: "Moves slowly, but holds the line.",
      unlockText: "Requires Shell Forge.",
    },
    bear: {
      name: "Bear Crusher",
      short: "BER",
      energyCost: 8,
      hp: 84,
      damage: 23,
      speed: 54,
      range: 30,
      cooldown: 1,
      size: 20,
      color: "#ffc685",
      description: "Hits camps hard and breaks heavy units.",
      unlockText: "Requires Bear Lodge.",
    },
  };

  const orcCatalog = {
    grunt: { name: "Grunt", hp: 34, damage: 7, speed: 52, range: 26, cooldown: 1, size: 14, color: "#e2826f", threat: 2 },
    slinger: { name: "Slinger", hp: 26, damage: 6, speed: 44, range: 62, cooldown: 1.3, size: 13, color: "#d95b67", threat: 2 },
    brute: { name: "Brute", hp: 60, damage: 14, speed: 40, range: 28, cooldown: 1.15, size: 18, color: "#b76559", threat: 4 },
    shaman: { name: "Shaman", hp: 38, damage: 10, speed: 48, range: 70, cooldown: 1.35, size: 15, color: "#cc8bff", threat: 4 },
    crusher: { name: "Crusher", hp: 92, damage: 21, speed: 32, range: 30, cooldown: 1.25, size: 21, color: "#a6493e", threat: 6 },
  };

  const stages = [
    {
      name: "Mossy Ford",
      flavor: "Scouts and small grunts probe the village road.",
      rewardGold: 95,
      rewardRescued: 1,
      rewardTerritory: 1,
      waves: [
        { name: "Scout Push", campHp: 54, budget: 12, pace: 1.55 },
        { name: "Broken Banner", campHp: 62, budget: 14, pace: 1.45 },
        { name: "Mud Bridge", campHp: 72, budget: 18, pace: 1.28 },
      ],
    },
    {
      name: "Ember Hollow",
      flavor: "Fast raiders and slingers split pressure on all three lanes.",
      rewardGold: 125,
      rewardRescued: 1,
      rewardTerritory: 1,
      waves: [
        { name: "Ash Patrol", campHp: 68, budget: 18, pace: 1.4 },
        { name: "Torch Alley", campHp: 76, budget: 20, pace: 1.18 },
        { name: "Twin Fires", campHp: 86, budget: 24, pace: 1.06 },
      ],
    },
    {
      name: "Bone Ridge",
      flavor: "Brutes appear and the camp walls take longer to crack.",
      rewardGold: 160,
      rewardRescued: 2,
      rewardTerritory: 1,
      waves: [
        { name: "Cracked Drums", campHp: 80, budget: 22, pace: 1.22 },
        { name: "White Stone", campHp: 92, budget: 28, pace: 1.04 },
        { name: "War Pit", campHp: 102, budget: 34, pace: 0.96 },
      ],
    },
    {
      name: "Blackroot Pass",
      flavor: "Shamans cover the front while crushers push the center lane.",
      rewardGold: 210,
      rewardRescued: 2,
      rewardTerritory: 1,
      waves: [
        { name: "Hex Smoke", campHp: 94, budget: 28, pace: 1.12 },
        { name: "Shadow March", campHp: 106, budget: 34, pace: 0.94 },
        { name: "Feral Keep", campHp: 124, budget: 40, pace: 0.84 },
      ],
    },
    {
      name: "Redfang Crater",
      flavor: "Final crater with crushers, shamans and constant lane swaps.",
      rewardGold: 280,
      rewardRescued: 3,
      rewardTerritory: 1,
      waves: [
        { name: "Red Wind", campHp: 108, budget: 34, pace: 1.04 },
        { name: "Molten Gate", campHp: 128, budget: 42, pace: 0.86 },
        { name: "Crater Chief", campHp: 154, budget: 52, pace: 0.76 },
      ],
    },
  ];

  const laneNames = ["Top", "Mid", "Bot"];
  const maxPlots = 9;
  const emptyPlots = Array.from({ length: maxPlots }, () => null);

  const defaultState = {
    gold: 150,
    rescued: 0,
    territory: 1,
    selectedBuilding: "berryFarm",
    selectedPlot: 0,
    selectedStage: 0,
    selectedLane: 1,
    plots: emptyPlots.slice(),
    clearedStages: [],
    unlockedStage: 0,
    log: [
      "The village is up. Berry Farm keeps your economy alive.",
      "Send Cat Scout into the right lane to begin your first raid.",
    ],
    raid: createEmptyRaid(),
    saveTick: 0,
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function createEmptyRaid() {
    return {
      active: false,
      stageIndex: 0,
      waveIndex: 0,
      fortHp: 0,
      fortMaxHp: 0,
      energy: 0,
      maxEnergy: 0,
      allies: [],
      enemies: [],
      unitCooldowns: {},
      transitionTimer: 0,
      nextEnemySpawnAt: 0,
      lastResult: "Preparing",
      waveMessage: "Raid idle",
      currentWave: null,
      battleTime: 0,
      lastReward: 0,
    };
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return clone(defaultState);
      }
      const parsed = JSON.parse(raw);
      const state = clone(defaultState);
      Object.assign(state, parsed);
      state.plots = Array.isArray(parsed.plots)
        ? parsed.plots.slice(0, maxPlots).concat(emptyPlots).slice(0, maxPlots)
        : emptyPlots.slice();
      state.log = Array.isArray(parsed.log) ? parsed.log.slice(0, 12) : [];
      state.clearedStages = Array.isArray(parsed.clearedStages)
        ? parsed.clearedStages.filter((value) => Number.isInteger(value))
        : [];
      state.raid = createEmptyRaid();
      return state;
    } catch (error) {
      return clone(defaultState);
    }
  }

  const state = loadState();

  function saveState() {
    const payload = {
      gold: state.gold,
      rescued: state.rescued,
      territory: state.territory,
      selectedBuilding: state.selectedBuilding,
      selectedPlot: state.selectedPlot,
      selectedStage: state.selectedStage,
      selectedLane: state.selectedLane,
      plots: state.plots,
      clearedStages: state.clearedStages,
      unlockedStage: state.unlockedStage,
      log: state.log.slice(0, 12),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }

  function addLog(message) {
    state.log.unshift(message);
    state.log = state.log.slice(0, 12);
    renderLog();
  }

  function getUnlockedPlots() {
    return Math.min(maxPlots, 4 + state.territory);
  }

  function getBattleMetrics() {
    const width = canvas.clientWidth || 960;
    const height = canvas.clientHeight || 480;
    return {
      width,
      height,
      fortX: Math.max(62, width * 0.09),
      campX: Math.min(width - 62, width * 0.91),
    };
  }

  function getEffects() {
    const effects = {
      incomePerSecond: 1,
      allyCap: 4,
      fortMaxHp: 100,
      damageMultiplier: 1,
      energyMax: 12,
      energyRegen: 1.55,
      unitCostDiscounts: {},
      unlockedUnits: { cat: true, dog: false, turtle: false, bear: false },
    };

    for (const plot of state.plots) {
      if (!plot) {
        continue;
      }
      const building = buildingCatalog[plot.type];
      const level = plot.level;
      effects.incomePerSecond += (building.income || 0) * level;
      effects.allyCap += (building.allyCap || 0) * level;
      effects.fortMaxHp += (building.fortHpBonus || 0) * level;
      effects.damageMultiplier += (building.damageBonus || 0) * level;
      if (plot.type === "trainingRing") {
        effects.energyMax += 0.35 * level;
      }
      if (building.unlocks) {
        for (const unitId of building.unlocks) {
          effects.unlockedUnits[unitId] = true;
        }
      }
      if (building.dogDiscount) {
        effects.unitCostDiscounts.dog =
          (effects.unitCostDiscounts.dog || 0) + building.dogDiscount * level;
      }
    }

    effects.energyMax = Math.round(effects.energyMax);
    effects.damageMultiplier = Number(effects.damageMultiplier.toFixed(2));
    return effects;
  }

  function getPlotUpgradeCost(plot) {
    const building = buildingCatalog[plot.type];
    return Math.round(building.cost * (1 + plot.level * building.upgradeScale));
  }

  function getSellValue(plot) {
    const building = buildingCatalog[plot.type];
    let total = 0;
    for (let level = 1; level <= plot.level; level += 1) {
      total +=
        level === 1
          ? building.cost
          : Math.round(building.cost * (1 + (level - 1) * building.upgradeScale));
    }
    return Math.round(total * building.sellRatio);
  }

  function getUnitEnergyCost(unitId) {
    const effects = getEffects();
    return Math.max(2, unitCatalog[unitId].energyCost - (effects.unitCostDiscounts[unitId] || 0));
  }

  function selectStage(index) {
    if (index > state.unlockedStage) {
      addLog("That camp is still locked.");
      return;
    }
    state.selectedStage = index;
    render();
  }

  function selectLane(index) {
    state.selectedLane = index;
    renderLanePicker();
    renderUnitBar();
  }

  function buildOnPlot(index) {
    const unlockedPlots = getUnlockedPlots();
    if (index >= unlockedPlots) {
      addLog("You need more territory to unlock that plot.");
      return;
    }
    state.selectedPlot = index;
    const existing = state.plots[index];
    if (existing) {
      render();
      return;
    }
    const building = buildingCatalog[state.selectedBuilding];
    if (state.territory < building.requiredTerritory) {
      addLog("The selected building needs more territory.");
      return;
    }
    if (state.gold < building.cost) {
      addLog("You do not have enough gold for that building.");
      return;
    }
    state.gold -= building.cost;
    state.plots[index] = { type: state.selectedBuilding, level: 1 };
    addLog(`${building.name} was built on plot ${index + 1}.`);
    saveState();
    render();
  }

  function upgradeSelectedPlot() {
    const plot = state.plots[state.selectedPlot];
    if (!plot) {
      return;
    }
    const cost = getPlotUpgradeCost(plot);
    if (state.gold < cost) {
      addLog("You need more gold for that upgrade.");
      return;
    }
    state.gold -= cost;
    plot.level += 1;
    addLog(`${buildingCatalog[plot.type].name} reached level ${plot.level}.`);
    saveState();
    render();
  }

  function sellSelectedPlot() {
    const plot = state.plots[state.selectedPlot];
    if (!plot) {
      return;
    }
    const value = getSellValue(plot);
    state.gold += value;
    addLog(`${buildingCatalog[plot.type].name} was sold for ${value} gold.`);
    state.plots[state.selectedPlot] = null;
    saveState();
    render();
  }

  function startRaid() {
    if (state.raid.active) {
      addLog("The raid is already running.");
      return;
    }
    const stageIndex = state.selectedStage;
    if (stageIndex > state.unlockedStage) {
      addLog("You need to clear the earlier camps first.");
      return;
    }

    const effects = getEffects();
    const stage = stages[stageIndex];
    state.raid = {
      active: true,
      stageIndex,
      waveIndex: 0,
      fortHp: effects.fortMaxHp,
      fortMaxHp: effects.fortMaxHp,
      energy: Math.min(8, effects.energyMax),
      maxEnergy: effects.energyMax,
      allies: [],
      enemies: [],
      unitCooldowns: {},
      transitionTimer: 1.2,
      nextEnemySpawnAt: 1,
      lastResult: "Raid in progress",
      waveMessage: `Wave 1: ${stage.waves[0].name}`,
      currentWave: {
        ...stage.waves[0],
        budgetRemaining: stage.waves[0].budget,
        campHpCurrent: stage.waves[0].campHp,
      },
      battleTime: 0,
      lastReward: 0,
    };
    dom.raidButton.textContent = "Raid Running";
    addLog(`You launched a raid toward ${stage.name}.`);
    render();
  }

  function spawnPet(unitId) {
    const raid = state.raid;
    if (!raid.active) {
      addLog("Start a raid first.");
      return;
    }
    const effects = getEffects();
    if (!effects.unlockedUnits[unitId]) {
      addLog(`${unitCatalog[unitId].name} is not unlocked yet.`);
      return;
    }
    if (raid.allies.length >= effects.allyCap) {
      addLog("The frontline is full. Build more Training Rings.");
      return;
    }
    const energyCost = getUnitEnergyCost(unitId);
    if (raid.energy < energyCost) {
      addLog("You do not have enough command for that unit.");
      return;
    }
    if ((raid.unitCooldowns[unitId] || 0) > 0) {
      return;
    }
    const lane = state.selectedLane;
    const template = unitCatalog[unitId];
    raid.energy -= energyCost;
    raid.unitCooldowns[unitId] = 0.42;
    raid.allies.push({
      id: `${unitId}-${Math.random().toString(36).slice(2, 8)}`,
      side: "ally",
      lane,
      unitId,
      x: getBattleMetrics().fortX + 18 + Math.random() * 8,
      hp: template.hp,
      maxHp: template.hp,
      damage: Math.round(template.damage * effects.damageMultiplier),
      speed: template.speed,
      range: template.range,
      cooldown: template.cooldown,
      cooldownRemaining: 0,
      size: template.size,
      color: template.color,
      label: template.short,
      flash: 0,
      drift: Math.random() * 100,
    });
    addLog(`${template.name} entered the ${laneNames[lane]} lane.`);
    render();
  }

  function getEnemyPool(stageIndex, waveIndex) {
    const pool = ["grunt", "slinger"];
    if (stageIndex >= 1 || waveIndex >= 1) {
      pool.push("brute");
    }
    if (stageIndex >= 2 || waveIndex >= 2) {
      pool.push("shaman");
    }
    if (stageIndex >= 3) {
      pool.push("crusher");
    }
    return pool;
  }

  function pickEnemy(pool, budgetRemaining) {
    const candidates = pool.filter((id) => orcCatalog[id].threat <= budgetRemaining);
    return candidates.length ? candidates[Math.floor(Math.random() * candidates.length)] : null;
  }

  function spawnEnemy() {
    const raid = state.raid;
    const wave = raid.currentWave;
    if (!wave || wave.budgetRemaining <= 0 || wave.campHpCurrent <= 0) {
      return;
    }
    const pick = pickEnemy(getEnemyPool(raid.stageIndex, raid.waveIndex), wave.budgetRemaining);
    if (!pick) {
      wave.budgetRemaining = 0;
      return;
    }
    const template = orcCatalog[pick];
    const lane = Math.floor(Math.random() * 3);
    wave.budgetRemaining -= template.threat;
    raid.enemies.push({
      id: `${pick}-${Math.random().toString(36).slice(2, 8)}`,
      side: "enemy",
      lane,
      unitId: pick,
      x: getBattleMetrics().campX - 18 - Math.random() * 8,
      hp: template.hp + raid.stageIndex * 4 + raid.waveIndex * 2,
      maxHp: template.hp + raid.stageIndex * 4 + raid.waveIndex * 2,
      damage: template.damage + raid.stageIndex + Math.floor(raid.waveIndex / 2),
      speed: template.speed + Math.max(0, raid.waveIndex - 1) * 2,
      range: template.range,
      cooldown: template.cooldown,
      cooldownRemaining: 0,
      size: template.size,
      color: template.color,
      label: template.name.slice(0, 2).toUpperCase(),
      flash: 0,
      drift: Math.random() * 100,
    });
  }

  function getLaneY(index) {
    const { height } = getBattleMetrics();
    const top = height * 0.28;
    const gap = height * 0.22;
    return top + index * gap;
  }

  function findNearestTarget(unit, opposingUnits) {
    let best = null;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const candidate of opposingUnits) {
      if (candidate.lane !== unit.lane) {
        continue;
      }
      const distance = Math.abs(candidate.x - unit.x);
      if (distance < bestDistance) {
        best = candidate;
        bestDistance = distance;
      }
    }
    return best;
  }

  function updateUnits(activeUnits, opposingUnits, side, dt) {
    const raid = state.raid;
    const { fortX, campX } = getBattleMetrics();
    const targetStructureX = side === "ally" ? campX : fortX;
    const direction = side === "ally" ? 1 : -1;
    for (const unit of activeUnits) {
      unit.cooldownRemaining = Math.max(0, unit.cooldownRemaining - dt);
      unit.flash = Math.max(0, unit.flash - dt * 2.2);

      const nearest = findNearestTarget(unit, opposingUnits);
      if (nearest && Math.abs(nearest.x - unit.x) <= unit.range + nearest.size * 0.7) {
        if (unit.cooldownRemaining <= 0) {
          nearest.hp -= unit.damage;
          nearest.flash = 1;
          unit.cooldownRemaining = unit.cooldown;
          unit.flash = 1;
        }
        continue;
      }

      const hasStructureTarget =
        side === "ally"
          ? raid.currentWave && raid.currentWave.campHpCurrent > 0
          : raid.fortHp > 0;

      if (hasStructureTarget && Math.abs(targetStructureX - unit.x) <= unit.range + 8) {
        if (unit.cooldownRemaining <= 0) {
          if (side === "ally" && raid.currentWave) {
            raid.currentWave.campHpCurrent = Math.max(0, raid.currentWave.campHpCurrent - unit.damage);
          } else {
            raid.fortHp = Math.max(0, raid.fortHp - unit.damage);
          }
          unit.cooldownRemaining = unit.cooldown;
          unit.flash = 1;
        }
      } else {
        unit.x += direction * unit.speed * dt;
      }

      unit.x = side === "ally" ? Math.min(unit.x, campX - 4) : Math.max(unit.x, fortX + 4);
    }
  }

  function advanceWave() {
    const raid = state.raid;
    const stage = stages[raid.stageIndex];
    const goldBonus = 20 + raid.waveIndex * 8;
    state.gold += goldBonus;
    raid.lastReward = goldBonus;
    addLog(`Wave ${raid.waveIndex + 1} collapsed. You gained ${goldBonus} gold.`);

    if (raid.waveIndex >= stage.waves.length - 1) {
      endRaid(true);
      return;
    }

    raid.waveIndex += 1;
    const nextWave = stage.waves[raid.waveIndex];
    raid.currentWave = {
      ...nextWave,
      budgetRemaining: nextWave.budget,
      campHpCurrent: nextWave.campHp,
    };
    raid.transitionTimer = 2;
    raid.nextEnemySpawnAt = 1;
    raid.waveMessage = `Wave ${raid.waveIndex + 1}: ${nextWave.name}`;
    addLog(`${nextWave.name} is next. Reposition your pets across the lanes.`);
  }

  function endRaid(victory) {
    const raid = state.raid;
    const stage = stages[raid.stageIndex];
    const firstClear = !state.clearedStages.includes(raid.stageIndex);

    if (victory) {
      const clearGold = stage.rewardGold + Math.round(raid.fortHp * 0.25);
      state.gold += clearGold;
      state.rescued += stage.rewardRescued;
      if (firstClear) {
        state.clearedStages.push(raid.stageIndex);
        state.unlockedStage = Math.min(stages.length - 1, state.unlockedStage + 1);
        state.territory = Math.min(5, state.territory + stage.rewardTerritory);
      }
      raid.lastResult = `Victory at ${stage.name}`;
      addLog(`${stage.name} was cleared. Reward: ${clearGold} gold, ${stage.rewardRescued} rescued cubs.`);
    } else {
      const pityGold = 18 + raid.waveIndex * 10;
      state.gold += pityGold;
      raid.lastResult = `The fort fell at ${stage.name}`;
      addLog(`Raid lost. The village received ${pityGold} gold to recover.`);
    }

    state.raid = {
      ...createEmptyRaid(),
      lastResult: raid.lastResult,
      waveMessage: victory ? "Camp cleared" : "Fort fallen",
      lastReward: raid.lastReward,
    };
    dom.raidButton.textContent = "Start Raid";
    saveState();
    render();
  }

  function updateRaid(dt) {
    const raid = state.raid;
    if (!raid.active) {
      return;
    }
    const effects = getEffects();
    raid.battleTime += dt;
    raid.maxEnergy = effects.energyMax;
    raid.fortMaxHp = effects.fortMaxHp;
    raid.energy = Math.min(raid.maxEnergy, raid.energy + effects.energyRegen * dt);

    Object.keys(raid.unitCooldowns).forEach((unitId) => {
      raid.unitCooldowns[unitId] = Math.max(0, raid.unitCooldowns[unitId] - dt);
    });

    if (raid.transitionTimer > 0) {
      raid.transitionTimer = Math.max(0, raid.transitionTimer - dt);
    } else if (raid.currentWave && raid.currentWave.campHpCurrent > 0 && raid.currentWave.budgetRemaining > 0) {
      raid.nextEnemySpawnAt -= dt;
      if (raid.nextEnemySpawnAt <= 0) {
        spawnEnemy();
        raid.nextEnemySpawnAt = raid.currentWave.pace * (0.8 + Math.random() * 0.35);
      }
    }

    updateUnits(raid.allies, raid.enemies, "ally", dt);
    updateUnits(raid.enemies, raid.allies, "enemy", dt);
    raid.allies = raid.allies.filter((unit) => unit.hp > 0);
    raid.enemies = raid.enemies.filter((unit) => unit.hp > 0);

    if (raid.fortHp <= 0) {
      endRaid(false);
      return;
    }
    if (raid.currentWave && raid.currentWave.campHpCurrent <= 0 && raid.enemies.length === 0 && raid.transitionTimer <= 0) {
      advanceWave();
    }
  }

  function resetProgress() {
    window.localStorage.removeItem(STORAGE_KEY);
    Object.assign(state, clone(defaultState));
    state.raid = createEmptyRaid();
    addLog("Progress was reset.");
    render();
  }

  function render() {
    renderHud();
    renderBuildMenu();
    renderPlots();
    renderBuildingDetails();
    renderStageList();
    renderLanePicker();
    renderUnitBar();
    renderObjectives();
    renderRoster();
    renderLog();
    renderHints();
    drawBattlefield();
  }

  function renderHud() {
    const effects = getEffects();
    dom.goldValue.textContent = Math.floor(state.gold).toString();
    dom.incomeValue.textContent = `+${effects.incomePerSecond.toFixed(1)} / sec`;
    dom.territoryValue.textContent = `${state.territory}`;
    dom.plotsValue.textContent = `${getUnlockedPlots()} parcele active`;
    dom.rescuedValue.textContent = `${state.rescued}`;
    dom.progressValue.textContent = `${state.clearedStages.length} / ${stages.length} camps cleared`;
    if (state.raid.active && state.raid.currentWave) {
      dom.waveValue.textContent = `Wave ${state.raid.waveIndex + 1}`;
      dom.energyValue.textContent = `Command ${state.raid.energy.toFixed(1)} / ${state.raid.maxEnergy}`;
    } else {
      dom.waveValue.textContent = state.raid.lastResult;
      dom.energyValue.textContent = `Command 0 / ${effects.energyMax}`;
    }
  }

  function renderBuildMenu() {
    dom.buildMenu.innerHTML = Object.entries(buildingCatalog)
      .map(([id, building]) => {
        const locked = state.territory < building.requiredTerritory;
        const selected = state.selectedBuilding === id;
        return `
          <button class="build-card ${selected ? "selected" : ""} ${locked ? "locked" : ""}" data-building="${id}">
            <div class="card-meta">${building.icon}</div>
            <h3>${building.name}</h3>
            <small>${building.description}</small>
            <div class="stage-pill">
              <span class="card-cost">${building.cost} gold</span>
              <span>${building.effectText}</span>
            </div>
          </button>
        `;
      })
      .join("");
  }

  function renderPlots() {
    const unlockedPlots = getUnlockedPlots();
    dom.plotGrid.innerHTML = state.plots
      .map((plot, index) => {
        const locked = index >= unlockedPlots;
        const selected = state.selectedPlot === index;
        if (locked) {
          return `
            <button class="plot locked ${selected ? "selected" : ""}" data-plot="${index}">
              <span class="card-meta">Plot ${index + 1}</span>
              <strong class="plot-title">Locked</strong>
              <span class="plot-subtitle">Conquer more territory to open it.</span>
            </button>
          `;
        }
        if (!plot) {
          const building = buildingCatalog[state.selectedBuilding];
          return `
            <button class="plot ${selected ? "selected" : ""}" data-plot="${index}">
              <span class="card-meta">Plot ${index + 1}</span>
              <strong class="plot-title">Empty Plot</strong>
              <span class="plot-subtitle">Build ${building.name} for ${building.cost} gold.</span>
            </button>
          `;
        }
        const data = buildingCatalog[plot.type];
        return `
          <button class="plot occupied ${selected ? "selected" : ""}" data-plot="${index}">
            <span class="card-meta">${data.icon}</span>
            <strong class="plot-title">${data.name}</strong>
            <span class="plot-subtitle">Level ${plot.level} - ${data.effectText}</span>
          </button>
        `;
      })
      .join("");
  }

  function renderBuildingDetails() {
    const plot = state.plots[state.selectedPlot];
    if (!plot) {
      const selected = buildingCatalog[state.selectedBuilding];
      dom.buildingDetails.innerHTML = `
        <h3>Selected Building</h3>
        <p class="panel-note">${selected.name}: ${selected.description}</p>
        <div class="detail-grid">
          <div class="detail-item">
            <span>Cost</span>
            <strong>${selected.cost} gold</strong>
          </div>
          <div class="detail-item">
            <span>Effect</span>
            <strong>${selected.effectText}</strong>
          </div>
        </div>
      `;
      return;
    }

    const building = buildingCatalog[plot.type];
    const upgradeCost = getPlotUpgradeCost(plot);
    const sellValue = getSellValue(plot);
    dom.buildingDetails.innerHTML = `
      <h3>${building.name}</h3>
      <p class="panel-note">${building.description}</p>
      <div class="detail-grid">
        <div class="detail-item">
          <span>Level</span>
          <strong>${plot.level}</strong>
        </div>
        <div class="detail-item">
          <span>Upgrade</span>
          <strong>${upgradeCost} gold</strong>
        </div>
        <div class="detail-item">
          <span>Effect</span>
          <strong>${building.effectText}</strong>
        </div>
        <div class="detail-item">
          <span>Sell</span>
          <strong>${sellValue} gold</strong>
        </div>
      </div>
      <div class="detail-actions">
        <button id="upgradePlotButton" class="mini-btn">Upgrade</button>
        <button id="sellPlotButton" class="mini-btn sell">Sell</button>
      </div>
    `;

    document.getElementById("upgradePlotButton").addEventListener("click", upgradeSelectedPlot);
    document.getElementById("sellPlotButton").addEventListener("click", sellSelectedPlot);
  }

  function renderStageList() {
    dom.stageList.innerHTML = stages
      .map((stage, index) => {
        const locked = index > state.unlockedStage;
        const cleared = state.clearedStages.includes(index);
        const selected = index === state.selectedStage;
        return `
          <button class="stage-card ${locked ? "locked" : ""} ${selected ? "selected" : ""}" data-stage="${index}">
            <div class="card-meta">Zone ${index + 1}</div>
            <h3>${stage.name}</h3>
            <small>${stage.flavor}</small>
            <div class="stage-pill">
              <span>${stage.rewardGold} gold</span>
              <span>${stage.rewardRescued} cubs</span>
              <span>${cleared ? "Clear" : locked ? "Locked" : "Ready"}</span>
            </div>
          </button>
        `;
      })
      .join("");
  }

  function renderLanePicker() {
    dom.lanePicker.innerHTML = laneNames
      .map(
        (name, index) => `
          <button class="lane-chip ${index === state.selectedLane ? "selected" : ""}" data-lane="${index}">
            ${name}
          </button>
        `
      )
      .join("");
  }

  function renderUnitBar() {
    const effects = getEffects();
    dom.unitBar.innerHTML = Object.entries(unitCatalog)
      .map(([unitId, unit]) => {
        const locked = !effects.unlockedUnits[unitId];
        const cost = getUnitEnergyCost(unitId);
        const cooldown =
          state.raid.active && state.raid.unitCooldowns[unitId]
            ? state.raid.unitCooldowns[unitId].toFixed(1)
            : "";
        return `
          <button class="unit-chip ${locked ? "locked" : ""}" data-unit="${unitId}">
            <strong>${unit.name}</strong>
            <small>${unit.description}</small>
            <div class="stage-pill">
              <span class="cost">${cost} command</span>
              <span>${locked ? unit.unlockText : "Lane " + laneNames[state.selectedLane]}</span>
              <span>${cooldown ? cooldown + "s" : "ready"}</span>
            </div>
          </button>
        `;
      })
      .join("");
  }

  function renderObjectives() {
    const berryLevels = state.plots
      .filter((plot) => plot && plot.type === "berryFarm")
      .reduce((sum, plot) => sum + plot.level, 0);
    const effects = getEffects();
    const nextObjectiveIndex = Math.min(state.unlockedStage, stages.length - 1);
    const objectives = [
      {
        title: "Build the economy",
        detail: "Construct or upgrade Berry Farm until you reach 3 total levels.",
        complete: berryLevels >= 3,
      },
      {
        title: "Unlock Dog Raider",
        detail: "Build at least one Kennel.",
        complete: effects.unlockedUnits.dog,
      },
      {
        title: "Capture the next camp",
        detail: `Clear ${stages[nextObjectiveIndex].name}.`,
        complete: state.clearedStages.includes(nextObjectiveIndex),
      },
      {
        title: "Rescue the captured cubs",
        detail: "Reach 5 rescued cubs in the campaign.",
        complete: state.rescued >= 5,
      },
    ];

    dom.objectiveCard.innerHTML = `
      <h3>Current Objectives</h3>
      <div class="objective-list">
        ${objectives
          .map(
            (objective) => `
              <div class="objective-item ${objective.complete ? "complete" : ""}">
                <strong>${objective.title}</strong>
                <small>${objective.detail}</small>
              </div>
            `
          )
          .join("")}
      </div>
    `;
  }

  function renderRoster() {
    const effects = getEffects();
    dom.unitRoster.innerHTML = `
      <h3>Pet Roster</h3>
      <div class="roster-list">
        ${Object.entries(unitCatalog)
          .map(([unitId, unit]) => {
            const locked = !effects.unlockedUnits[unitId];
            return `
              <div class="roster-item">
                <strong>${unit.name} ${locked ? "- locked" : "- ready"}</strong>
                <small>${unit.description}</small>
                <small>HP ${unit.hp} - DMG ${unit.damage} - Cost ${getUnitEnergyCost(unitId)}</small>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderLog() {
    dom.eventLog.innerHTML = state.log
      .map(
        (message, index) => `
          <div class="log-entry">
            <strong>${String(index + 1).padStart(2, "0")}.</strong>
            ${message}
          </div>
        `
      )
      .join("");
  }

  function renderHints() {
    const stage = stages[state.selectedStage];
    const effects = getEffects();
    dom.villageHint.textContent = `Gold flows at ${effects.incomePerSecond.toFixed(1)} / sec. Training Ring raises the frontline to ${effects.allyCap} active pets.`;
    dom.raidHint.textContent = state.raid.active
      ? `${state.raid.waveMessage} - Fort ${Math.ceil(state.raid.fortHp)} / ${state.raid.fortMaxHp} hp`
      : `${stage.name}: ${stage.flavor}`;
  }

  function drawBattlefield() {
    resizeCanvas();
    const { width, height } = getBattleMetrics();
    ctx.clearRect(0, 0, width, height);

    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#d7f0b8");
    sky.addColorStop(0.48, "#6ea371");
    sky.addColorStop(1, "#2b4a34");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.arc(116, 76, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(width - 120, 92, 40, 0, Math.PI * 2);
    ctx.fill();

    drawTerrain(width, height);
    drawStructures();
    drawUnits(state.raid.allies);
    drawUnits(state.raid.enemies);
    drawOverlay();
  }

  function drawTerrain(width, height) {
    for (let lane = 0; lane < 3; lane += 1) {
      const laneHeight = Math.max(52, height * 0.14);
      const y = getLaneY(lane) - laneHeight / 2;
      ctx.fillStyle = lane === state.selectedLane ? "rgba(255, 240, 188, 0.12)" : "rgba(255, 240, 188, 0.06)";
      ctx.strokeStyle = "rgba(255, 240, 188, 0.16)";
      ctx.lineWidth = 2;
      roundRect(ctx, 32, y, width - 64, laneHeight, 24);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(20, 32, 22, 0.18)";
      for (let x = 72; x < width - 90; x += 86) {
        ctx.beginPath();
        ctx.arc(x + ((lane + 1) % 3) * 9, y + 16 + (x % 24), 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawStructures() {
    const raid = state.raid;
    const { fortX, campX, height } = getBattleMetrics();
    const fortHp = raid.active ? raid.fortHp : getEffects().fortMaxHp;
    const fortMaxHp = raid.active ? raid.fortMaxHp : getEffects().fortMaxHp;
    const campHp = raid.active && raid.currentWave ? raid.currentWave.campHpCurrent : 0;
    const campMaxHp = raid.active && raid.currentWave ? raid.currentWave.campHp : 0;
    drawFort(fortX, height / 2, fortHp, fortMaxHp, "#6f4c37", "#ffd29b", "PET FORT");
    drawFort(campX, height / 2, campHp, campMaxHp, "#673329", "#ffab8d", "ORC CAMP");
  }

  function drawFort(x, centerY, hp, maxHp, bodyColor, roofColor, label) {
    const scale = Math.max(0.68, Math.min(1, getBattleMetrics().height / 480));
    const bodyWidth = 84 * scale;
    const bodyHeight = 120 * scale;
    const roofHalf = 52 * scale;
    const roofPeak = 90 * scale;
    const healthWidth = 72 * scale;
    ctx.save();
    ctx.translate(x, centerY);
    ctx.fillStyle = bodyColor;
    roundRect(ctx, -bodyWidth / 2, -bodyHeight / 2, bodyWidth, bodyHeight, 22 * scale);
    ctx.fill();
    ctx.fillStyle = roofColor;
    ctx.beginPath();
    ctx.moveTo(-roofHalf, -bodyHeight * 0.35);
    ctx.lineTo(0, -roofPeak);
    ctx.lineTo(roofHalf, -bodyHeight * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.fillRect(-10 * scale, -10 * scale, 20 * scale, 34 * scale);
    ctx.fillStyle = "#f8f2d8";
    ctx.font = `bold ${Math.max(10, 14 * scale)}px Trebuchet MS`;
    ctx.textAlign = "center";
    ctx.fillText(label, 0, bodyHeight / 2 + 24 * scale);
    if (maxHp > 0) {
      drawBar(
        -healthWidth / 2,
        -roofPeak - 22 * scale,
        healthWidth,
        Math.max(6, 8 * scale),
        hp / maxHp,
        label === "PET FORT" ? "#7ce1a9" : "#ff8b74"
      );
    }
    ctx.restore();
  }

  function drawUnits(units) {
    ctx.textAlign = "center";
    ctx.font = "bold 11px Trebuchet MS";
    for (const unit of units) {
      const y = getLaneY(unit.lane);
      const pulse = unit.flash > 0 ? unit.flash * 4 : 0;
      ctx.save();
      ctx.translate(unit.x, y + Math.sin(unit.drift + performance.now() * 0.004) * 2);
      ctx.fillStyle = unit.color;
      ctx.beginPath();
      ctx.arc(0, 0, unit.size + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.beginPath();
      ctx.ellipse(0, unit.size + 7, unit.size * 0.9, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#132019";
      ctx.fillText(unit.label, 0, 3);
      drawBar(-unit.size, -unit.size - 12, unit.size * 2, 5, unit.hp / unit.maxHp, "#f6f0d3");
      ctx.restore();
    }
  }

  function drawOverlay() {
    const raid = state.raid;
    const stage = stages[state.selectedStage];
    const { width, height } = getBattleMetrics();
    const leftBoxWidth = Math.min(300, width - 44);
    const rightBoxWidth = Math.min(284, width - 44);
    const rightBoxX = width - rightBoxWidth - 22;
    ctx.fillStyle = "rgba(8, 14, 12, 0.48)";
    roundRect(ctx, 22, 18, leftBoxWidth, 96, 22);
    ctx.fill();
    ctx.fillStyle = "#f6f0d3";
    ctx.font = "bold 18px Georgia";
    ctx.textAlign = "left";
    ctx.fillText(stage.name, 42, 48);
    ctx.font = "14px Trebuchet MS";
    ctx.fillStyle = "#d8e0be";
    ctx.fillText(state.raid.active ? state.raid.waveMessage : stage.flavor, 42, 74);
    ctx.fillText(
      state.raid.active
        ? `Command ${state.raid.energy.toFixed(1)} / ${state.raid.maxEnergy}`
        : `Ready for raid - lane ${laneNames[state.selectedLane]}`,
      42,
      98
    );

    if (raid.active && raid.currentWave) {
      ctx.fillStyle = "rgba(8, 14, 12, 0.48)";
      roundRect(ctx, rightBoxX, 18, rightBoxWidth, 114, 22);
      ctx.fill();
      ctx.fillStyle = "#f6f0d3";
      ctx.font = "bold 16px Georgia";
      ctx.fillText(`Wave ${raid.waveIndex + 1} / ${stages[raid.stageIndex].waves.length}`, rightBoxX + 20, 48);
      ctx.font = "14px Trebuchet MS";
      ctx.fillStyle = "#d8e0be";
      ctx.fillText(`Fort HP: ${Math.ceil(raid.fortHp)} / ${raid.fortMaxHp}`, rightBoxX + 20, 76);
      ctx.fillText(`Camp HP: ${Math.ceil(raid.currentWave.campHpCurrent)} / ${raid.currentWave.campHp}`, rightBoxX + 20, 98);
      ctx.fillText(`Enemy budget: ${Math.max(0, raid.currentWave.budgetRemaining)}`, rightBoxX + 20, 120);
    }

    if (!raid.active && raid.lastResult && raid.lastResult !== "Preparing") {
      const resultWidth = Math.min(388, width - 44);
      const resultHeight = 118;
      const resultX = Math.max(22, width / 2 - resultWidth / 2);
      const resultY = Math.max(110, height / 2 - resultHeight / 2);
      ctx.fillStyle = "rgba(8, 14, 12, 0.52)";
      roundRect(ctx, resultX, resultY, resultWidth, resultHeight, 26);
      ctx.fill();
      ctx.textAlign = "center";
      ctx.fillStyle = "#f6f0d3";
      ctx.font = "bold 22px Georgia";
      ctx.fillText(raid.lastResult, width / 2, resultY + 44);
      ctx.font = "14px Trebuchet MS";
      ctx.fillStyle = "#d8e0be";
      ctx.fillText("Press Start Raid for the next attempt.", width / 2, resultY + 70);
      ctx.fillText("Build your economy and grow the fort between battles.", width / 2, resultY + 92);
    }
  }

  function drawBar(x, y, width, height, ratio, color) {
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    roundRect(ctx, x, y, width, height, height / 2);
    ctx.fill();
    ctx.fillStyle = color;
    roundRect(ctx, x, y, Math.max(0, width * Math.max(0, Math.min(1, ratio))), height, height / 2);
    ctx.fill();
  }

  function roundRect(context, x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.lineTo(x + width - radius, y);
    context.quadraticCurveTo(x + width, y, x + width, y + radius);
    context.lineTo(x + width, y + height - radius);
    context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    context.lineTo(x + radius, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - radius);
    context.lineTo(x, y + radius);
    context.quadraticCurveTo(x, y, x + radius, y);
    context.closePath();
  }

  function resizeCanvas() {
    const width = canvas.clientWidth;
    const ratio = window.devicePixelRatio || 1;
    const nextWidth = Math.round(width * ratio);
    const nextHeight = Math.round(width * 0.5 * ratio);
    if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
      canvas.width = nextWidth;
      canvas.height = nextHeight;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
  }

  function tick(timestamp) {
    if (!tick.last) {
      tick.last = timestamp;
    }
    const dt = Math.min(0.05, (timestamp - tick.last) / 1000);
    tick.last = timestamp;
    tick.uiAccum = (tick.uiAccum || 0) + dt;
    state.gold += getEffects().incomePerSecond * dt;
    state.saveTick += dt;
    updateRaid(dt);
    drawBattlefield();
    if (tick.uiAccum >= 0.15) {
      tick.uiAccum = 0;
      renderHud();
      renderHints();
      renderUnitBar();
    }
    if (state.saveTick >= 4) {
      state.saveTick = 0;
      saveState();
    }
    requestAnimationFrame(tick);
  }

  dom.buildMenu.addEventListener("click", (event) => {
    const button = event.target.closest("[data-building]");
    if (!button) {
      return;
    }
    state.selectedBuilding = button.dataset.building;
    render();
  });

  dom.plotGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-plot]");
    if (!button) {
      return;
    }
    buildOnPlot(Number(button.dataset.plot));
  });

  dom.stageList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-stage]");
    if (!button) {
      return;
    }
    selectStage(Number(button.dataset.stage));
  });

  dom.lanePicker.addEventListener("click", (event) => {
    const button = event.target.closest("[data-lane]");
    if (!button) {
      return;
    }
    selectLane(Number(button.dataset.lane));
  });

  dom.unitBar.addEventListener("click", (event) => {
    const button = event.target.closest("[data-unit]");
    if (!button) {
      return;
    }
    spawnPet(button.dataset.unit);
  });
  dom.raidButton.addEventListener("click", startRaid);
  dom.resetButton.addEventListener("click", resetProgress);
  window.addEventListener("resize", drawBattlefield);

  render();
  requestAnimationFrame(tick);
})();
