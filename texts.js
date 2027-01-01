// Words of the site. Every pair is [Ukrainian, English].
const ITEM_TEXT = {
  metal_sheet: ['Хвилястий бірюзовий лист з іржавими краями.', 'A wavy teal sheet with rusty edges.'],
  car_wheel: ['Автомобільне колесо, яке вже стерлося.', 'A car wheel that has seen too many roads.'],
  rusty_barrel: ['Бірюзова бочка з іржею. З такої зроблено тулуб робота-коня.', 'A teal barrel with rust. The body of the robot horse is made of one.'],
  shock_absorber: ['Іржава пружина на штоку, яка скрипить.', 'A rusty spring on a rod, and it squeaks.'],
  carousel_head: ['Кремова кінська голова із золотою гривою.', 'A cream horse head with a golden mane.'],
  car_battery: ['Автомобільний акумулятор із блискавкою. Трохи протікає.', 'A car battery with a lightning bolt. It leaks a little.'],
  lonely_boot: ['Старий черевик із відклеєною підошвою. Пари до нього немає.', 'An old boot with a loose sole. The other one is long gone.'],
  tin_kettle: ['Бляшаний чайник із бірюзовою ручкою.', 'A tin kettle with a teal handle.'],
  bent_wheel: ['Погнуте колесо з кривими спицями.', 'A bent wheel with crooked spokes.'],
  cracked_vase: ['Бірюзова ваза з тріщиною на весь бік і надбитим краєм.', 'A teal vase with a crack down its side and a chipped rim.'],
  grumpy_gnome: ['Садовий гном, який усім невдоволений.', 'A garden gnome who is happy with nothing.'],
  humming_toaster: ['Жовтий тостер із вогниками, який сам собі гуде.', 'A yellow toaster with little lights that hums to itself.'],
  pocket_volcano: ['Кишеньковий вулкан: у тріщинах світиться лава.', 'A volcano for your pocket, with lava glowing in the cracks.'],
  sleepy_sofa: ['Фіолетовий диван із латкою на підлокітнику.', 'A purple sofa with a patch on its armrest.'],
  wobbly_fridge: ['Старий холодильник, що хитається на ніжках.', 'An old fridge that wobbles on its feet.'],
  backyard_rocket: ["Саморобна ракета з чийогось подвір'я.", "A homemade rocket from somebody's backyard."],
  robot_shell: ['Порожній корпус робота, з якого стирчать дроти.', 'An empty robot body with wires sticking out.'],
  robot_motor: ['Мотор, який чхає, але працює.', 'A motor that sneezes but still runs.'],
  robot_brain: ['Рожевий мозок у скляній колбі. Дуже впертий.', 'A pink brain in a glass jar. Very stubborn.'],
  riccio_forchettino: ['Їжак, у якого замість голок виделки.', 'A hedgehog with forks for spines.'],
  lumachino_mollino: ['Равлик, який живе в пружині.', 'A snail that lives in a spring.'],
  serpentino_calzino: ['Змія в шкарпетці. Або шкарпетка, яка є змією.', 'A snake in a sock. Or a sock that is a snake.'],
  gattone_termosifone: ['Довгий кіт із батареєю опалення замість тулуба.', 'A long cat with a radiator for a body.'],
  polpo_lampadario: ['Восьминіг-люстра зі свічкою на кожному щупальці.', 'An octopus chandelier with a candle on every arm.'],
  scorched_pan: ['Пригоріла сковорідка з дуже давнім сніданком.', 'A burnt pan with a very old breakfast.'],
  inside_out_umbrella: ['Парасоля, яку вивернув вітер.', 'An umbrella that the wind turned inside out.'],
  leaky_bathtub: ['Дірява ванна, у якій живе гумова качечка.', 'A leaky bathtub, home to a rubber duck.'],
  squeaky_bicycle: ['Скрипучий велосипед. Круглим лишилося одне колесо.', 'A squeaky bicycle. Only one wheel is still round.'],
  slice_of_moon: ['Скибка місяця, відрізана, як диня.', 'A slice of the moon, cut like a melon.'],
  bottled_storm: ['Гроза, якій тісно в пляшці.', 'A thunderstorm that hardly fits its bottle.'],
  tin_can_crown: ['Корона короля звалища з бляшанок і золотої стрічки.', 'The crown of the junkyard king, made of tin cans and gold ribbon.'],
};

// Things that no dig brings up. made: comes from a station. Without it the card says that the thing is planned.
const PARTS = [
  { id: 'circuit_board', name: ['Плата', 'Circuit board'], text: ['Зелена плата з чипом. Без неї не зібрати робота-коня.', 'A green board with a chip. The robot horse cannot be built without one.'], made: 'CircuitBoard' },
];

const LOOK = [['палиці й картон', 'sticks and cardboard'], ['шина, ящик, бляха', 'tyre, crate and tin'], ['іржава бочка', 'a rusty barrel'], ['латунь і шестерні', 'brass and gears'], ['чиста сталь', 'clean steel'], ['сталь із золотом, починає світитися', 'steel with gold, starting to glow'], ['мармур і золото', 'marble and gold'], ['золото й лаври', 'gold and laurels'], ['зірка в кільці', 'a star in a ring'], ["сонце на п'єдесталі", 'a sun on a pedestal']];

// Things that a Prestige level opens: pictures, then the words. With plan: true in the fourth place they are not in the game yet.
const LEVEL_PLAN = {
  2: ['metalworking_bench metal_cart', "У діда із замовленнями з'являється <b>верстат по металу</b>. На ньому збирають <a href=\"#metal_cart\">металевий віз</a>, удвічі більший за дерев'яний.", 'The old man with the orders sells the <b>metalworking bench</b>. It makes the <a href="#metal_cart">metal cart</a>, twice as big as the wooden one.'],
  4: ['chip_station robot_horse', "У діда з'являється <b>станція чипів</b>. Із платою з неї можна зібрати <a href=\"#robot_horse\">робота-коня</a>, який тягне віз замість тебе.", 'The old man sells the <b>chip station</b>. With a board from it you can build the <a href="#robot_horse">robot horse</a>, which pulls the cart for you.'],
  6: ['robotic_cart_1 robotic_cart_4', 'Можна зібрати <a href="#robotic_cart_1">роботизований віз</a>, який сам возить речі на базу. У нього чотири рівні якості.', 'You can build the <a href="#robotic_cart_1">robotic cart</a>, which takes things home by itself. It has four levels of quality.'],
};
