// Numbers of the game. Chances are in percent.
const AS_OF = '2027-01-01';
const ITEMS = [
{"id":"lonely_boot","name":"Lonely Boot","cat":"Clothing","rarity":"Common","size":"Small","digs":3,"base":8,"scrap":1,"yard":11.62,"lucky":8.955,"rare":10.312},
{"id":"tin_kettle","name":"Tin Kettle","cat":"Kitchenware","rarity":"Common","size":"Small","digs":6,"base":12,"scrap":3,"yard":9.507,"lucky":7.327,"rare":8.438},
{"id":"bent_wheel","name":"Bent Wheel","cat":"Parts","rarity":"Common","size":"Small","digs":6,"base":12,"scrap":4,"yard":7.394,"lucky":5.698,"rare":6.562},
{"id":"cracked_vase","name":"Cracked Vase","cat":"Decor","rarity":"Uncommon","size":"Small","digs":9,"base":16,"scrap":1,"yard":2.113,"lucky":2.442,"rare":1.875},
{"id":"grumpy_gnome","name":"Grumpy Gnome","cat":"Decor","rarity":"Uncommon","size":"Small","digs":9,"base":16,"scrap":2,"yard":1.408,"lucky":1.628,"rare":1.25},
{"id":"humming_toaster","name":"Humming Toaster","cat":"Appliance","rarity":"Rare","size":"Small","digs":12,"base":20,"scrap":4,"yard":1.408,"lucky":3.256,"rare":3.75,"fx":[["SalePrice","+3%"],["StationSpeed","+15%"]]},
{"id":"pocket_volcano","name":"Pocket Volcano","cat":"Artifact","rarity":"Epic","size":"Small","digs":15,"base":24,"scrap":3,"yard":0.704,"lucky":2.171,"rare":1.875,"fx":[["SalePrice","+5%"],["Digging","+25%"]]},
{"id":"sleepy_sofa","name":"Sleepy Sofa","cat":"Decor","rarity":"Common","size":"Large","digs":12,"base":32,"scrap":4,"yard":2.817,"lucky":2.171,"rare":2.5},
{"id":"wobbly_fridge","name":"Wobbly Fridge","cat":"Appliance","rarity":"Uncommon","size":"Large","digs":12,"base":36,"scrap":10,"yard":1.761,"lucky":2.035,"rare":1.562},
{"id":"backyard_rocket","name":"Backyard Rocket","cat":"Artifact","rarity":"Epic","size":"Large","digs":15,"base":48,"scrap":12,"yard":0.704,"lucky":2.171,"rare":1.875,"fx":[["WalkSpeed","+6%"],["Cart","+20%"]]},
{"id":"robot_shell","name":"Empty Robot Shell","cat":"Parts","rarity":"Uncommon","size":"Small","digs":9,"base":16,"scrap":5,"yard":4.225,"lucky":4.225,"rare":3.75,"robot":true},
{"id":"robot_motor","name":"Sputtering Motor","cat":"Parts","rarity":"Uncommon","size":"Small","digs":9,"base":16,"scrap":6,"yard":4.225,"lucky":4.225,"rare":3.75,"robot":true},
{"id":"robot_brain","name":"Stubborn Robot Brain","cat":"Parts","rarity":"Rare","size":"Small","digs":12,"base":20,"scrap":3,"yard":2.817,"lucky":2.817,"rare":2.5,"robot":true},
{"id":"riccio_forchettino","name":"Riccio Forchettino","cat":"Kitchenware","rarity":"Uncommon","size":"Small","digs":9,"base":16,"scrap":4,"yard":1.408,"lucky":1.628,"rare":1.25},
{"id":"lumachino_mollino","name":"Lumachino Mollino","cat":"Parts","rarity":"Uncommon","size":"Small","digs":9,"base":16,"scrap":4,"yard":1.408,"lucky":1.628,"rare":1.25},
{"id":"serpentino_calzino","name":"Serpentino Calzino","cat":"Clothing","rarity":"Rare","size":"Small","digs":12,"base":20,"scrap":1,"yard":0.704,"lucky":1.628,"rare":1.875,"fx":[["WalkSpeed","+4%"],["Backpack","+10%"]]},
{"id":"gattone_termosifone","name":"Gattone Termosifone","cat":"Appliance","rarity":"Rare","size":"Large","digs":12,"base":42,"scrap":11,"yard":0.704,"lucky":1.628,"rare":1.875,"fx":[["Storage","+20%"],["StationSpeed","+10%"]]},
{"id":"polpo_lampadario","name":"Polpo Lampadario","cat":"Decor","rarity":"Epic","size":"Large","digs":15,"base":48,"scrap":8,"yard":0.704,"lucky":2.171,"rare":1.875,"fx":[["Luck","+15%"],["Backpack","+20%"]]},
{"id":"scorched_pan","name":"Scorched Pan","cat":"Kitchenware","rarity":"Common","size":"Small","digs":6,"base":10,"scrap":3,"yard":4.577,"lucky":3.528,"rare":4.062},
{"id":"inside_out_umbrella","name":"Inside-Out Umbrella","cat":"Clothing","rarity":"Common","size":"Small","digs":6,"base":10,"scrap":2,"yard":4.225,"lucky":3.256,"rare":3.75},
{"id":"leaky_bathtub","name":"Leaky Bathtub","cat":"Decor","rarity":"Common","size":"Large","digs":12,"base":32,"scrap":7,"yard":2.113,"lucky":1.628,"rare":1.875},
{"id":"squeaky_bicycle","name":"Squeaky Bicycle","cat":"Parts","rarity":"Uncommon","size":"Large","digs":12,"base":36,"scrap":8,"yard":1.761,"lucky":2.035,"rare":1.562},
{"id":"slice_of_moon","name":"Slice of Moon","cat":"Artifact","rarity":"Uncommon","size":"Small","digs":9,"base":16,"scrap":1,"yard":1.408,"lucky":1.628,"rare":1.25},
{"id":"bottled_storm","name":"Bottled Storm","cat":"Artifact","rarity":"Rare","size":"Small","digs":12,"base":20,"scrap":2,"yard":0.704,"lucky":1.628,"rare":1.875,"fx":[["Luck","+10%"],["Digging","+10%"]]},
{"id":"tin_can_crown","name":"Tin Can Crown","cat":"Clothing","rarity":"Epic","size":"Small","digs":15,"base":24,"scrap":6,"yard":0.704,"lucky":2.171,"rare":1.875,"fx":[["Luck","+5%"],["SalePrice","+10%"]]},
{"id":"metal_sheet","name":"Rusty Metal Sheet","cat":"Parts","rarity":"Common","size":"Large","digs":12,"base":32,"scrap":8,"yard":5.282,"lucky":4.07,"rare":4.688},
{"id":"car_wheel","name":"Bald Car Wheel","cat":"Parts","rarity":"Common","size":"Small","digs":6,"base":12,"scrap":3,"yard":10.563,"lucky":8.141,"rare":9.375},
{"id":"rusty_barrel","name":"Rusty Barrel","cat":"Parts","rarity":"Common","size":"Large","digs":12,"base":32,"scrap":7,"yard":2.465,"lucky":1.899,"rare":2.188},
{"id":"shock_absorber","name":"Squeaky Shock Absorber","cat":"Parts","rarity":"Uncommon","size":"Small","digs":9,"base":16,"scrap":5,"yard":4.225,"lucky":4.884,"rare":3.75},
{"id":"carousel_head","name":"Carousel Horse Head","cat":"Parts","rarity":"Uncommon","size":"Small","digs":9,"base":16,"scrap":3,"yard":2.817,"lucky":3.256,"rare":2.5},
{"id":"car_battery","name":"Leaky Car Battery","cat":"Parts","rarity":"Uncommon","size":"Small","digs":9,"base":16,"scrap":4,"yard":3.521,"lucky":4.07,"rare":3.125}
];
const STATIONS = {"cart":[3,6,9,12,18,24,30,36,42,51,60],"speed":[100,150,200,250,300,350,400,450,500,550,600],"storage":[12,24,45,75,120,170,235,310,400,500,600],"shop":[4,5,6,7,8,9,10,11,12,13,14],"limits":[1,1,2,4,6,7,8,9,10,11],"clean":[8,50],"repair":[10,30],"recycle":[2,6],"unload":[2,5],"station":[120,8],"steps":[[3000,150],[6000,300],[9000,450],[12000,600],[15000,750]]};
const EXHIBITS = 8;
const LEVELS = [
{"n":0,"price":0,"scrap":0,"museum":3,"useful":2,"museumCost":[550,55],"shop":5,"shopAll":[12,1],"fx":{"SalePrice":0,"Luck":0,"WalkSpeed":0,"Digging":0},"limit":1,"follow":1},
{"n":1,"price":60,"scrap":10,"museum":5,"useful":2,"museumCost":[1400,110],"shop":6,"shopAll":[32,2],"fx":{"SalePrice":2,"Luck":2,"WalkSpeed":0,"Digging":0},"limit":1,"follow":1},
{"n":2,"price":460,"scrap":25,"museum":7,"useful":2,"museumCost":[2200,150],"shop":7,"shopAll":[72,3],"fx":{"SalePrice":4,"Luck":4,"WalkSpeed":0,"Digging":0},"limit":2,"follow":1},
{"n":3,"price":2400,"scrap":60,"museum":9,"useful":1,"museumCost":[3000,190],"shop":8,"shopAll":[137,4],"fx":{"SalePrice":6,"Luck":6,"WalkSpeed":0,"Digging":0},"limit":4,"follow":1},
{"n":4,"price":4300,"scrap":130,"museum":11,"useful":0,"museumCost":[3800,230],"shop":9,"shopAll":[252,6],"fx":{"SalePrice":8,"Luck":8,"WalkSpeed":0,"Digging":0},"limit":6,"follow":1},
{"n":5,"price":7700,"scrap":200,"museum":13,"useful":0,"museumCost":[4600,270],"shop":10,"shopAll":[462,10],"fx":{"SalePrice":10,"Luck":10,"WalkSpeed":5,"Digging":3},"limit":7,"follow":3},
{"n":6,"price":12300,"scrap":270,"museum":15,"useful":0,"museumCost":[5400,310],"shop":11,"shopAll":[822,17],"fx":{"SalePrice":12,"Luck":12,"WalkSpeed":10,"Digging":6},"limit":8,"follow":3},
{"n":7,"price":18700,"scrap":350,"museum":17,"useful":0,"museumCost":[6200,350],"shop":12,"shopAll":[1452,29],"fx":{"SalePrice":14,"Luck":14,"WalkSpeed":15,"Digging":9},"limit":9,"follow":3},
{"n":8,"price":27000,"scrap":430,"museum":19,"useful":0,"museumCost":[7000,390],"shop":13,"shopAll":[2552,50],"fx":{"SalePrice":16,"Luck":16,"WalkSpeed":20,"Digging":12},"limit":10,"follow":3},
{"n":9,"price":38200,"scrap":500,"museum":21,"useful":0,"museumCost":[7800,430],"shop":14,"shopAll":[4452,87],"fx":{"SalePrice":18,"Luck":18,"WalkSpeed":25,"Digging":15},"limit":11,"follow":5}
];
const REWARDS = {"time":[{"Minutes":5,"Reward":{"Coins":15}},{"Minutes":15,"Reward":{"Scrap":5}},{"Minutes":30,"Reward":{"Coins":30,"Scrap":10}},{"Minutes":60,"Reward":{"Find":"Rare"}}],"daily":[{"Coins":30,"Scrap":10},{"Coins":50,"Scrap":15},{"Coins":100},{"Coins":120,"Scrap":30},{"Find":"Rare"},{"Find":"Epic"},{"BoostSeconds":600,"Coins":200,"Scrap":50}],"idle":3};
// Recipes: price in coins and Scrap, parts with their number, and what is made before. robotic: [times the wooden cart, studs per second].
const CARTS = {"benches":{"ChipStation":[900,60],"MetalworkingBench":[300,20]},"metal":2,"pull":75,"quests":{"MetalCart":[100,10],"RobotHorse":[300,25],"RoboticCart":[800,60]},"recipes":{"CartBody":{"at":"MetalworkingBench","parts":[["metal_sheet",3],["car_wheel",4],["shock_absorber",2],["rusty_barrel",1]],"prestige":6},"CartBrain":{"at":"ChipStation","parts":[["robot_brain",1],["car_battery",1],["tin_kettle",2]],"prestige":6},"CircuitBoard":{"at":"ChipStation","parts":[["car_battery",1],["tin_kettle",2]],"prestige":4},"MetalCart":{"at":"MetalworkingBench","parts":[["metal_sheet",2],["car_wheel",4],["shock_absorber",1]],"prestige":2},"RobotHorse":{"at":"MetalworkingBench","made":["CircuitBoard"],"parts":[["metal_sheet",1],["car_wheel",2],["shock_absorber",2],["carousel_head",1],["car_battery",1],["rusty_barrel",1]],"prestige":4},"RoboticCart":{"at":"MetalworkingBench","made":["CartBody","CartBrain"],"parts":[],"prestige":6},"RoboticCart2":{"at":"MetalworkingBench","parts":[["metal_sheet",2],["car_wheel",2],["shock_absorber",1],["car_battery",1]],"prestige":6,"price":[600,50]},"RoboticCart3":{"at":"MetalworkingBench","parts":[["metal_sheet",2],["car_wheel",2],["shock_absorber",1],["car_battery",1]],"prestige":6,"price":[1500,100]},"RoboticCart4":{"at":"MetalworkingBench","parts":[["metal_sheet",2],["car_wheel",2],["shock_absorber",1],["car_battery",1]],"prestige":6,"price":[3000,200]}},"robotic":[[1,18,100],[2,24,120],[3,32,130],[4,48,160]]};
