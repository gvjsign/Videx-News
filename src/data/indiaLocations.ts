export interface CityLocation {
  name: string;
}

export interface DistrictLocation {
  name: string;
  cities: string[];
}

export interface StateLocation {
  state: string;
  type: string;
  districts: DistrictLocation[];
}

const RAW_INDIA_LOCATIONS: StateLocation[] = [
  {
    "state": "Andaman and Nicobar Islands",
    "type": "Union Territory",
    "districts": [
      {
        "name": "Nicobar",
        "cities": [
          "Car Nicobar",
          "Campbell Bay",
          "Great Nicobar",
          "Nancowry"
        ]
      },
      {
        "name": "North and Middle Andaman",
        "cities": [
          "Diglipur",
          "Mayabunder",
          "Rangat"
        ]
      },
      {
        "name": "South Andaman",
        "cities": [
          "Garacharma",
          "Havelock Island",
          "Neil Island",
          "Port Blair"
        ]
      }
    ]
  },
  {
    "state": "Andhra Pradesh",
    "type": "State",
    "districts": [
      {
        "name": "Alluri Sitharama Raju",
        "cities": [
          "Alluri Sitharama Raju",
          "Paderu",
          "Araku Valley",
          "Chintapalli",
          "Rampachodavaram",
          "Maredumilli",
          "Ananthagiri",
          "Chinturu",
          "Hukumpeta",
          "Koyyuru",
          "G. Madugula",
          "Yetapaka"
        ]
      },
      {
        "name": "Anakapalli",
        "cities": [
          "Anakapalli",
          "Narsipatnam",
          "Yelamanchili",
          "Chodavaram",
          "Madugula",
          "Payakaraopeta",
          "Nakkapalli",
          "Kasimkota",
          "Sabbavaram",
          "Paravada",
          "Atchutapuram",
          "Rambilli",
          "Munagapaka"
        ]
      },
      {
        "name": "Ananthapuramu",
        "cities": [
          "Ananthapuramu",
          "Anantapur",
          "Guntakal",
          "Tadipatri",
          "Gooty",
          "Rayadurgam",
          "Kalyandurgam",
          "Uravakonda",
          "Singanamala",
          "Pamidi",
          "Yadiki",
          "Kambadur",
          "Kanekal",
          "Vajrakarur"
        ]
      },
      {
        "name": "Annamayya",
        "cities": [
          "Annamayya",
          "Rayachoti",
          "Madanapalle",
          "Rajampet",
          "Pileru",
          "Kodur",
          "Tamballapalle",
          "Vayalpad",
          "Kalikiri",
          "Gurramkonda",
          "Lakkireddipalli",
          "Mulakalacheruvu",
          "Punganur"
        ]
      },
      {
        "name": "Bapatla",
        "cities": [
          "Bapatla",
          "Chirala",
          "Repalle",
          "Addanki",
          "Vetapalem",
          "Parchur",
          "Inkollu",
          "Martur",
          "Karamchedu",
          "Vemuru",
          "Bhattiprolu",
          "Cherukupalli",
          "Nagaram"
        ]
      },
      {
        "name": "Chittoor",
        "cities": [
          "Chittoor",
          "Palamaner",
          "Kuppam",
          "Punganur",
          "Nagari",
          "Karvetinagar",
          "Bangarupalem",
          "Gangadhara Nellore",
          "Puthalapattu",
          "Baireddipalle",
          "Sodam",
          "Ramakuppam",
          "Santhipuram"
        ]
      },
      {
        "name": "Dr. B. R. Ambedkar Konaseema",
        "cities": [
          "Amalapuram",
          "Ravulapalem",
          "Razole",
          "Mandapeta",
          "Ramachandrapuram",
          "Kothapeta",
          "Mummidivaram",
          "Allavaram",
          "Uppalaguptam",
          "Malikipuram",
          "Sakhinetipalli",
          "Ambajipeta",
          "Atreyapuram",
          "Alamuru"
        ]
      },
      {
        "name": "East Godavari",
        "cities": [
          "East Godavari",
          "Rajahmundry",
          "Rajamahendravaram",
          "Kovvur",
          "Nidadavole",
          "Devarapalli",
          "Gopalapuram",
          "Chagallu",
          "Anaparthi",
          "Biccavolu",
          "Rajanagaram",
          "Korukonda",
          "Kadiam",
          "Peravali"
        ]
      },
      {
        "name": "Eluru",
        "cities": [
          "Eluru",
          "Jangareddygudem",
          "Nuzvid",
          "Kaikaluru",
          "Chintalapudi",
          "Polavaram",
          "Denduluru",
          "Unguturu",
          "Bhimadole",
          "Dwaraka Tirumala",
          "Kamavarapukota",
          "Koyyalagudem",
          "Mandavalli",
          "Mudinepalli"
        ]
      },
      {
        "name": "Guntur",
        "cities": [
          "Guntur",
          "Tenali",
          "Mangalagiri",
          "Tadepalli",
          "Ponnur",
          "Bapatla",
          "Prathipadu",
          "Pedakakani",
          "Duggirala",
          "Kollipara",
          "Chebrolu",
          "Vatticherukuru",
          "Medikonduru",
          "Phirangipuram",
          "Thullur"
        ]
      },
      {
        "name": "Kakinada",
        "cities": [
          "Kakinada",
          "Tuni",
          "Pithapuram",
          "Peddapuram",
          "Samalkota",
          "Jaggampeta",
          "Prathipadu",
          "Yeleswaram",
          "Gollaprolu",
          "Kirlampudi",
          "Thondangi",
          "Karapa",
          "Tallarevu",
          "Uppada",
          "Gandepalli"
        ]
      },
      {
        "name": "Krishna",
        "cities": [
          "Krishna",
          "Machilipatnam",
          "Gudivada",
          "Vuyyuru",
          "Avanigadda",
          "Pedana",
          "Gannavaram",
          "Pamarru",
          "Movva",
          "Challapalli",
          "Nagayalanka",
          "Bantumilli",
          "Kankipadu",
          "Pamidimukkala",
          "Thotlavalluru"
        ]
      },
      {
        "name": "Kurnool",
        "cities": [
          "Kurnool",
          "Adoni",
          "Yemmiganur",
          "Pattikonda",
          "Alur",
          "Mantralayam",
          "Kodumur",
          "Kosigi",
          "Gudur",
          "Devanakonda",
          "Holagunda",
          "Kowthalam",
          "Orvakal",
          "Aspari"
        ]
      },
      {
        "name": "Nandyal",
        "cities": [
          "Nandyal",
          "Dhone",
          "Atmakur",
          "Allagadda",
          "Nandikotkur",
          "Banaganapalle",
          "Srisailam",
          "Koilkuntla",
          "Betamcherla",
          "Panyam",
          "Gospadu",
          "Sirvel",
          "Mahanandi",
          "Chagalamarri"
        ]
      },
      {
        "name": "NTR District",
        "cities": [
          "NTR District",
          "Vijayawada",
          "Nandigama",
          "Jaggayyapeta",
          "Mylavaram",
          "Tiruvuru",
          "Ibrahimpatnam",
          "Kondapalli",
          "Kanchikacherla",
          "Vissannapeta",
          "Chandarlapadu",
          "Penuganchiprolu",
          "Vatsavai",
          "Veerullapadu"
        ]
      },
      {
        "name": "Palnadu",
        "cities": [
          "Palnadu",
          "Narasaraopet",
          "Chilakaluripet",
          "Sattenapalle",
          "Piduguralla",
          "Macherla",
          "Vinukonda",
          "Gurazala",
          "Dachepalli",
          "Krosuru",
          "Amaravati",
          "Rentachintala",
          "Atchampet",
          "Nuzendla"
        ]
      },
      {
        "name": "Prakasam",
        "cities": [
          "Prakasam",
          "Ongole",
          "Markapur",
          "Kandukur",
          "Kanigiri",
          "Giddalur",
          "Podili",
          "Chimakurthy",
          "Darsi",
          "Cumbum",
          "Tangutur",
          "Singarayakonda",
          "Yerragondapalem",
          "Pamur"
        ]
      },
      {
        "name": "SPS Nellore",
        "cities": [
          "Nellore",
          "Kavali",
          "Gudur",
          "Atmakur",
          "Naidupeta",
          "Kovur",
          "Sullurpeta",
          "Buchireddypalem",
          "Allur",
          "Kandukur",
          "Udayagiri",
          "Indukurpet",
          "Venkatachalam",
          "Muthukur"
        ]
      },
      {
        "name": "Sri Sathya Sai",
        "cities": [
          "Sri Sathya Sai",
          "Puttaparthi",
          "Hindupur",
          "Dharmavaram",
          "Kadiri",
          "Penukonda",
          "Madakasira",
          "Lepakshi",
          "Bukkapatnam",
          "Gorantla",
          "Kothacheruvu",
          "Mudigubba",
          "Nallamada"
        ]
      },
      {
        "name": "Srikakulam",
        "cities": [
          "Srikakulam",
          "Amadalavalasa",
          "Palasa",
          "Kasibugga",
          "Ichchapuram",
          "Tekkali",
          "Narasannapeta",
          "Sompeta",
          "Ponduru",
          "Kaviti",
          "Hiramandalam",
          "Ranastalam",
          "Gara",
          "Etcherla"
        ]
      },
      {
        "name": "Tirupathi",
        "cities": [
          "Tirupathi",
          "Tirupati",
          "Chandragiri",
          "Srikalahasti",
          "Venkatagiri",
          "Nagari",
          "Puttur",
          "Renigunta",
          "Gudur",
          "Sullurpeta",
          "Naidupeta",
          "Yerpedu",
          "Pakala",
          "Satyavedu",
          "Varadaiahpalem"
        ]
      },
      {
        "name": "Visakhapatnam",
        "cities": [
          "Visakhapatnam",
          "Gajuwaka",
          "Bheemunipatnam",
          "Madhurawada",
          "Pendurthi",
          "Gopalapatnam",
          "MVP Colony",
          "Rushikonda",
          "Seethammadhara",
          "Malkapuram",
          "Anandapuram",
          "Padmanabham",
          "Simhachalam",
          "Kurmannapalem",
          "Duvvada"
        ]
      },
      {
        "name": "Vijayanagaram",
        "cities": [
          "Vijayanagaram",
          "Vizianagaram",
          "Bobbili",
          "Parvathipuram",
          "Salur",
          "Cheepurupalli",
          "Gajapathinagaram",
          "Kothavalasa",
          "Nellimarla",
          "Srungavarapukota",
          "Bhimili",
          "Garividi",
          "Rajam",
          "Bhogapuram"
        ]
      },
      {
        "name": "West Godavari",
        "cities": [
          "Bhimavaram",
          "Tadepalligudem",
          "Tanuku",
          "Palakollu",
          "Narasapuram",
          "West Godavari",
          "Akividu",
          "Attili",
          "Bhimadole",
          "Ganapavaram",
          "Iragavaram",
          "Kalla",
          "Mogalthur",
          "Palakoderu",
          "Pentapadu",
          "Penugonda",
          "Penumantra",
          "Poduru",
          "Undi",
          "Veeravasaram",
          "Yelamanchili",
          "Pippara",
          "Maruteru"
        ]
      },
      {
        "name": "YSR Kadapa",
        "cities": [
          "Kadapa",
          "Proddatur",
          "Pulivendula",
          "Jammalamadugu",
          "Badvel",
          "Mydukur",
          "Yerraguntla",
          "Kamalapuram",
          "Vempalle",
          "Sidhout",
          "Khajipet",
          "Duvvur",
          "Porumamilla",
          "Vallur"
        ]
      }
    ]
  },
  {
    "state": "Arunachal Pradesh",
    "type": "State",
    "districts": [
      {
        "name": "Anjaw",
        "cities": [
          "Anjaw"
        ]
      },
      {
        "name": "Changlang",
        "cities": [
          "Bordumsa",
          "Changlang",
          "Jairampur",
          "Miao"
        ]
      },
      {
        "name": "Dibang Valley",
        "cities": [
          "Dibang Valley"
        ]
      },
      {
        "name": "East Kameng",
        "cities": [
          "East Kameng"
        ]
      },
      {
        "name": "East Siang",
        "cities": [
          "Bilat",
          "Mebo",
          "Pasighat",
          "Ruksin"
        ]
      },
      {
        "name": "Kra Daadi",
        "cities": [
          "Kra Daadi"
        ]
      },
      {
        "name": "Kurung Kumey",
        "cities": [
          "Kurung Kumey"
        ]
      },
      {
        "name": "Lohit",
        "cities": [
          "Lohit"
        ]
      },
      {
        "name": "Longding",
        "cities": [
          "Longding"
        ]
      },
      {
        "name": "Lower Dibang Valley",
        "cities": [
          "Lower Dibang Valley"
        ]
      },
      {
        "name": "Lower Siang",
        "cities": [
          "Lower Siang"
        ]
      },
      {
        "name": "Lower Subansiri",
        "cities": [
          "Hapoli",
          "Pistana",
          "Yachuli",
          "Ziro"
        ]
      },
      {
        "name": "Namsai",
        "cities": [
          "Namsai"
        ]
      },
      {
        "name": "Papum Pare",
        "cities": [
          "Doimukh",
          "Itanagar",
          "Naharlagun",
          "Nirjuli"
        ]
      },
      {
        "name": "Siang",
        "cities": [
          "Siang"
        ]
      },
      {
        "name": "Tawang",
        "cities": [
          "Jang",
          "Lumla",
          "Tawang",
          "Zimithang"
        ]
      },
      {
        "name": "Tirap",
        "cities": [
          "Tirap"
        ]
      },
      {
        "name": "Upper Siang",
        "cities": [
          "Upper Siang"
        ]
      },
      {
        "name": "Upper Subansiri",
        "cities": [
          "Upper Subansiri"
        ]
      },
      {
        "name": "West Kameng",
        "cities": [
          "West Kameng"
        ]
      },
      {
        "name": "West Siang",
        "cities": [
          "West Siang"
        ]
      }
    ]
  },
  {
    "state": "Assam",
    "type": "State",
    "districts": [
      {
        "name": "Baksa",
        "cities": [
          "Baksa"
        ]
      },
      {
        "name": "Barpeta",
        "cities": [
          "Barpeta"
        ]
      },
      {
        "name": "Biswanath",
        "cities": [
          "Biswanath"
        ]
      },
      {
        "name": "Bongaigaon",
        "cities": [
          "Bongaigaon"
        ]
      },
      {
        "name": "Cachar",
        "cities": [
          "Katigorah",
          "Lakhipur",
          "Silchar",
          "Sonai"
        ]
      },
      {
        "name": "Charaideo",
        "cities": [
          "Charaideo"
        ]
      },
      {
        "name": "Chirang",
        "cities": [
          "Chirang"
        ]
      },
      {
        "name": "Darrang",
        "cities": [
          "Darrang"
        ]
      },
      {
        "name": "Dhemaji",
        "cities": [
          "Dhemaji"
        ]
      },
      {
        "name": "Dhubri",
        "cities": [
          "Dhubri"
        ]
      },
      {
        "name": "Dibrugarh",
        "cities": [
          "Chabua",
          "Dibrugarh",
          "Duliajan",
          "Moranhat",
          "Naharkatiya"
        ]
      },
      {
        "name": "Dima Hasao",
        "cities": [
          "Dima Hasao"
        ]
      },
      {
        "name": "Goalpara",
        "cities": [
          "Goalpara"
        ]
      },
      {
        "name": "Golaghat",
        "cities": [
          "Golaghat"
        ]
      },
      {
        "name": "Hailakandi",
        "cities": [
          "Hailakandi"
        ]
      },
      {
        "name": "Hojai",
        "cities": [
          "Hojai"
        ]
      },
      {
        "name": "Jorhat",
        "cities": [
          "Jorhat",
          "Majuli",
          "Mariani",
          "Titabor"
        ]
      },
      {
        "name": "Kamrup",
        "cities": [
          "Kamrup"
        ]
      },
      {
        "name": "Kamrup Metropolitan",
        "cities": [
          "Chandrapur",
          "Dispur",
          "Guwahati",
          "North Guwahati"
        ]
      },
      {
        "name": "Karbi Anglong",
        "cities": [
          "Karbi Anglong"
        ]
      },
      {
        "name": "Karimganj",
        "cities": [
          "Karimganj"
        ]
      },
      {
        "name": "Kokrajhar",
        "cities": [
          "Kokrajhar"
        ]
      },
      {
        "name": "Lakhimpur",
        "cities": [
          "Lakhimpur"
        ]
      },
      {
        "name": "Majuli",
        "cities": [
          "Majuli"
        ]
      },
      {
        "name": "Morigaon",
        "cities": [
          "Morigaon"
        ]
      },
      {
        "name": "Nagaon",
        "cities": [
          "Dhing",
          "Hojai",
          "Kaliabor",
          "Nagaon",
          "Raha"
        ]
      },
      {
        "name": "Nalbari",
        "cities": [
          "Nalbari"
        ]
      },
      {
        "name": "Sivasagar",
        "cities": [
          "Sivasagar"
        ]
      },
      {
        "name": "Sonitpur",
        "cities": [
          "Dhekiajuli",
          "Jamugurihat",
          "Rangapara",
          "Tezpur"
        ]
      },
      {
        "name": "South Salmara-Mankachar",
        "cities": [
          "South Salmara-Mankachar"
        ]
      },
      {
        "name": "Tinsukia",
        "cities": [
          "Digboi",
          "Doomdooma",
          "Margherita",
          "Tinsukia"
        ]
      },
      {
        "name": "Udalguri",
        "cities": [
          "Udalguri"
        ]
      },
      {
        "name": "West Karbi Anglong",
        "cities": [
          "West Karbi Anglong"
        ]
      }
    ]
  },
  {
    "state": "Bihar",
    "type": "State",
    "districts": [
      {
        "name": "Araria",
        "cities": [
          "Araria"
        ]
      },
      {
        "name": "Arwal",
        "cities": [
          "Arwal"
        ]
      },
      {
        "name": "Aurangabad",
        "cities": [
          "Aurangabad"
        ]
      },
      {
        "name": "Banka",
        "cities": [
          "Banka"
        ]
      },
      {
        "name": "Begusarai",
        "cities": [
          "Bakhri",
          "Ballia",
          "Barauni",
          "Begusarai",
          "Teghra"
        ]
      },
      {
        "name": "Bhagalpur",
        "cities": [
          "Bhagalpur",
          "Colgong",
          "Kahalgaon",
          "Naugachhia",
          "Sultanganj"
        ]
      },
      {
        "name": "Bhojpur",
        "cities": [
          "Arrah",
          "Behea",
          "Jagdishpur",
          "Piro",
          "Shahpur"
        ]
      },
      {
        "name": "Buxar",
        "cities": [
          "Buxar"
        ]
      },
      {
        "name": "Darbhanga",
        "cities": [
          "Baheri",
          "Benipur",
          "Darbhanga",
          "Hayaghat",
          "Jale"
        ]
      },
      {
        "name": "East Champaran (Motihari)",
        "cities": [
          "East Champaran (Motihari)"
        ]
      },
      {
        "name": "Gaya",
        "cities": [
          "Bodh Gaya",
          "Gaya",
          "Manpur",
          "Sherghati",
          "Tekari"
        ]
      },
      {
        "name": "Gopalganj",
        "cities": [
          "Gopalganj"
        ]
      },
      {
        "name": "Jamui",
        "cities": [
          "Jamui"
        ]
      },
      {
        "name": "Jehanabad",
        "cities": [
          "Jehanabad"
        ]
      },
      {
        "name": "Kaimur (Bhabua)",
        "cities": [
          "Kaimur (Bhabua)"
        ]
      },
      {
        "name": "Katihar",
        "cities": [
          "Katihar"
        ]
      },
      {
        "name": "Khagaria",
        "cities": [
          "Khagaria"
        ]
      },
      {
        "name": "Kishanganj",
        "cities": [
          "Kishanganj"
        ]
      },
      {
        "name": "Lakhisarai",
        "cities": [
          "Lakhisarai"
        ]
      },
      {
        "name": "Madhepura",
        "cities": [
          "Madhepura"
        ]
      },
      {
        "name": "Madhubani",
        "cities": [
          "Madhubani"
        ]
      },
      {
        "name": "Munger (Monghyr)",
        "cities": [
          "Munger (Monghyr)"
        ]
      },
      {
        "name": "Muzaffarpur",
        "cities": [
          "Kanti",
          "Marwan",
          "Motipur",
          "Muzaffarpur",
          "Sahebganj"
        ]
      },
      {
        "name": "Nalanda",
        "cities": [
          "Bihar Sharif",
          "Hilsa",
          "Islampur",
          "Rajgir",
          "Silao"
        ]
      },
      {
        "name": "Nawada",
        "cities": [
          "Nawada"
        ]
      },
      {
        "name": "Patna",
        "cities": [
          "Barh",
          "Bihta",
          "Danapur",
          "Fatwah",
          "Mokama",
          "Patna",
          "Phulwari Sharif"
        ]
      },
      {
        "name": "Purnia",
        "cities": [
          "Banmankhi",
          "Dhamdaha",
          "Kasba",
          "Purnia"
        ]
      },
      {
        "name": "Purnia (Purnea)",
        "cities": [
          "Purnia (Purnea)"
        ]
      },
      {
        "name": "Rohtas",
        "cities": [
          "Rohtas"
        ]
      },
      {
        "name": "Saharsa",
        "cities": [
          "Saharsa"
        ]
      },
      {
        "name": "Samastipur",
        "cities": [
          "Samastipur"
        ]
      },
      {
        "name": "Saran",
        "cities": [
          "Saran"
        ]
      },
      {
        "name": "Sheikhpura",
        "cities": [
          "Sheikhpura"
        ]
      },
      {
        "name": "Sheohar",
        "cities": [
          "Sheohar"
        ]
      },
      {
        "name": "Sitamarhi",
        "cities": [
          "Sitamarhi"
        ]
      },
      {
        "name": "Siwan",
        "cities": [
          "Siwan"
        ]
      },
      {
        "name": "Supaul",
        "cities": [
          "Supaul"
        ]
      },
      {
        "name": "Vaishali",
        "cities": [
          "Vaishali"
        ]
      },
      {
        "name": "West Champaran",
        "cities": [
          "West Champaran"
        ]
      }
    ]
  },
  {
    "state": "Chandigarh",
    "type": "Union Territory",
    "districts": [
      {
        "name": "Chandigarh",
        "cities": [
          "Chandigarh",
          "Industrial Area",
          "Manimajra",
          "Sector 17",
          "Sector 35"
        ]
      }
    ]
  },
  {
    "state": "Chandigarh (UT)",
    "type": "State",
    "districts": [
      {
        "name": "Chandigarh",
        "cities": [
          "Chandigarh"
        ]
      }
    ]
  },
  {
    "state": "Chhattisgarh",
    "type": "State",
    "districts": [
      {
        "name": "Balod",
        "cities": [
          "Balod"
        ]
      },
      {
        "name": "Baloda Bazar",
        "cities": [
          "Baloda Bazar"
        ]
      },
      {
        "name": "Balrampur",
        "cities": [
          "Balrampur"
        ]
      },
      {
        "name": "Bastar",
        "cities": [
          "Bastar",
          "Jagdalpur",
          "Lohandiguda",
          "Tokapal"
        ]
      },
      {
        "name": "Bemetara",
        "cities": [
          "Bemetara"
        ]
      },
      {
        "name": "Bijapur",
        "cities": [
          "Bijapur"
        ]
      },
      {
        "name": "Bilaspur",
        "cities": [
          "Bilha",
          "Bilaspur",
          "Kota",
          "Ratanpur",
          "Takhatpur"
        ]
      },
      {
        "name": "Dantewada (South Bastar)",
        "cities": [
          "Dantewada (South Bastar)"
        ]
      },
      {
        "name": "Dhamtari",
        "cities": [
          "Dhamtari"
        ]
      },
      {
        "name": "Durg",
        "cities": [
          "Bhilai",
          "Durg",
          "Jamul",
          "Kumhari",
          "Patan",
          "Risali"
        ]
      },
      {
        "name": "Gariyaband",
        "cities": [
          "Gariyaband"
        ]
      },
      {
        "name": "Janjgir-Champa",
        "cities": [
          "Janjgir-Champa"
        ]
      },
      {
        "name": "Jashpur",
        "cities": [
          "Jashpur"
        ]
      },
      {
        "name": "Kabirdham (Kawardha)",
        "cities": [
          "Kabirdham (Kawardha)"
        ]
      },
      {
        "name": "Kanker (North Bastar)",
        "cities": [
          "Kanker (North Bastar)"
        ]
      },
      {
        "name": "Kondagaon",
        "cities": [
          "Kondagaon"
        ]
      },
      {
        "name": "Korba",
        "cities": [
          "Dipka",
          "Gevra",
          "Katghora",
          "Korba",
          "Pali"
        ]
      },
      {
        "name": "Korea (Koriya)",
        "cities": [
          "Korea (Koriya)"
        ]
      },
      {
        "name": "Mahasamund",
        "cities": [
          "Mahasamund"
        ]
      },
      {
        "name": "Mungeli",
        "cities": [
          "Mungeli"
        ]
      },
      {
        "name": "Narayanpur",
        "cities": [
          "Narayanpur"
        ]
      },
      {
        "name": "Raigarh",
        "cities": [
          "Raigarh"
        ]
      },
      {
        "name": "Raipur",
        "cities": [
          "Abhanpur",
          "Arang",
          "Birgaon",
          "Nava Raipur",
          "Raipur",
          "Tilda Neora"
        ]
      },
      {
        "name": "Rajnandgaon",
        "cities": [
          "Chhuikhadan",
          "Dongargarh",
          "Khairagarh",
          "Rajnandgaon"
        ]
      },
      {
        "name": "Sukma",
        "cities": [
          "Sukma"
        ]
      },
      {
        "name": "Surajpur  ",
        "cities": [
          "Surajpur  "
        ]
      },
      {
        "name": "Surguja",
        "cities": [
          "Surguja"
        ]
      }
    ]
  },
  {
    "state": "Dadra and Nagar Haveli (UT)",
    "type": "State",
    "districts": [
      {
        "name": "Dadra & Nagar Haveli",
        "cities": [
          "Dadra & Nagar Haveli"
        ]
      }
    ]
  },
  {
    "state": "Dadra and Nagar Haveli and Daman and Diu",
    "type": "Union Territory",
    "districts": [
      {
        "name": "Dadra and Nagar Haveli",
        "cities": [
          "Athal",
          "Dadra",
          "Naroli",
          "Silvassa"
        ]
      },
      {
        "name": "Daman",
        "cities": [
          "Daman",
          "Dunetha",
          "Marwad",
          "Nani Daman"
        ]
      },
      {
        "name": "Diu",
        "cities": [
          "Bucharwada",
          "Diu",
          "Fudam",
          "Ghoghla",
          "Vanakbara"
        ]
      }
    ]
  },
  {
    "state": "Daman and Diu (UT)",
    "type": "State",
    "districts": [
      {
        "name": "Daman",
        "cities": [
          "Daman"
        ]
      },
      {
        "name": "Diu",
        "cities": [
          "Diu"
        ]
      }
    ]
  },
  {
    "state": "Delhi (NCT)",
    "type": "Union Territory",
    "districts": [
      {
        "name": "Central Delhi",
        "cities": [
          "Civil Lines",
          "Daryaganj",
          "Karol Bagh",
          "Pahar Ganj",
          "Rajinder Nagar"
        ]
      },
      {
        "name": "East Delhi",
        "cities": [
          "Gandhi Nagar",
          "Laxmi Nagar",
          "Mayur Vihar",
          "Patparganj",
          "Preet Vihar"
        ]
      },
      {
        "name": "New Delhi",
        "cities": [
          "Chanakyapuri",
          "Connaught Place",
          "Lodhi Road",
          "New Delhi",
          "Vasant Kunj"
        ]
      },
      {
        "name": "North Delhi",
        "cities": [
          "Model Town",
          "Narela",
          "Pitampura",
          "Rohini",
          "Shalimar Bagh"
        ]
      },
      {
        "name": "North East  Delhi",
        "cities": [
          "North East  Delhi"
        ]
      },
      {
        "name": "North West  Delhi",
        "cities": [
          "North West  Delhi"
        ]
      },
      {
        "name": "Shahdara",
        "cities": [
          "Shahdara"
        ]
      },
      {
        "name": "South Delhi",
        "cities": [
          "Greater Kailash",
          "Hauz Khas",
          "Malviya Nagar",
          "Mehrauli",
          "Saket"
        ]
      },
      {
        "name": "South East Delhi",
        "cities": [
          "South East Delhi"
        ]
      },
      {
        "name": "South West  Delhi",
        "cities": [
          "South West  Delhi"
        ]
      },
      {
        "name": "West Delhi",
        "cities": [
          "Dwarka",
          "Janakpuri",
          "Punjabi Bagh",
          "Rajouri Garden",
          "Tilak Nagar"
        ]
      }
    ]
  },
  {
    "state": "Goa",
    "type": "State",
    "districts": [
      {
        "name": "North Goa",
        "cities": [
          "Bicholim",
          "Calangute",
          "Candolim",
          "Mapusa",
          "Panaji",
          "Pernem",
          "Porvorim"
        ]
      },
      {
        "name": "South Goa",
        "cities": [
          "Benaulim",
          "Canacona",
          "Colva",
          "Curchorem",
          "Margao",
          "Ponda",
          "Vasco da Gama"
        ]
      }
    ]
  },
  {
    "state": "Gujarat",
    "type": "State",
    "districts": [
      { "name": "Amreli", "cities": ["Amreli", "Savarkundla", "Rajula", "Dhari", "Babra", "Bagasara"] },
      { "name": "Anand", "cities": ["Anand", "Vidyanagar", "Khambhat", "Borsad", "Petlad", "Karamsad"] },
      { "name": "Aravalli", "cities": ["Aravalli", "Modasa", "Bayad", "Bhiloda", "Malpur"] },
      { "name": "Banaskantha", "cities": ["Banaskantha", "Palanpur", "Deesa", "Tharad", "Dhanera", "Ambaji"] },
      { "name": "Banaskantha (Palanpur)", "cities": ["Banaskantha (Palanpur)", "Palanpur", "Deesa", "Ambaji"] },
      { "name": "Bharuch", "cities": ["Bharuch", "Ankleshwar", "Jambusar", "Amod", "Hansot", "Dahej"] },
      { "name": "Bhavnagar", "cities": ["Bhavnagar", "Mahuva", "Palitana", "Sihor", "Talaja", "Gariadhar"] },
      { "name": "Botad", "cities": ["Botad", "Gadhada", "Barwala", "Ranpur"] },
      { "name": "Chhota Udaipur", "cities": ["Chhota Udaipur", "Bodeli", "Sankheda", "Jetpur Pavi", "Nasvadi"] },
      { "name": "Chhota Udepur", "cities": ["Chhota Udepur", "Bodeli", "Kavant"] },
      { "name": "Dahod", "cities": ["Dahod", "Jhalod", "Limkheda", "Devgadh Baria", "Fatepura"] },
      { "name": "Dang", "cities": ["Dang", "Ahwa", "Saputara", "Waghai", "Subir"] },
      { "name": "Dangs (Ahwa)", "cities": ["Dangs (Ahwa)", "Ahwa", "Saputara", "Waghai"] },
      { "name": "Devbhoomi Dwarka", "cities": ["Devbhoomi Dwarka", "Dwarka", "Khambhalia", "Okha", "Bhanvad", "Kalyanpur"] },
      { "name": "Gandhinagar", "cities": ["Gandhinagar", "Kalol", "Dehgam", "Mansa", "Adalaj", "GIFT City"] },
      { "name": "Gir Somnath", "cities": ["Gir Somnath", "Veraval", "Somnath", "Una", "Kodinar", "Talala"] },
      { "name": "Jamnagar", "cities": ["Jamnagar", "Dhrol", "Kalavad", "Jamjodhpur", "Lalpur", "Sikka"] },
      { "name": "Junagadh", "cities": ["Junagadh", "Keshod", "Mangrol", "Manavadar", "Vanthali", "Visavadar"] },
      { "name": "Kachchh", "cities": ["Kachchh", "Bhuj", "Gandhidham", "Mundra", "Anjar", "Mandvi", "Bhachau"] },
      { "name": "Kheda", "cities": ["Kheda", "Nadiad", "Kapadvanj", "Mahudha", "Matar", "Dakor"] },
      { "name": "Kheda (Nadiad)", "cities": ["Kheda (Nadiad)", "Nadiad", "Kapadvanj", "Dakor"] },
      { "name": "Kutch", "cities": ["Kutch", "Bhuj", "Gandhidham", "Mundra", "Mandvi", "Anjar"] },
      { "name": "Mahisagar", "cities": ["Mahisagar", "Lunawada", "Balasinor", "Santrampur", "Kadana"] },
      { "name": "Mehsana", "cities": ["Mehsana", "Unjha", "Visnagar", "Kadi", "Vijapur", "Vadnagar"] },
      { "name": "Morbi", "cities": ["Morbi", "Wankaner", "Halvad", "Tankara", "Maliya"] },
      { "name": "Narmada", "cities": ["Narmada", "Rajpipla", "Kevadia", "Dediapada", "Sagbara"] },
      { "name": "Narmada (Rajpipla)", "cities": ["Narmada (Rajpipla)", "Rajpipla", "Kevadia"] },
      { "name": "Navsari", "cities": ["Navsari", "Bilimora", "Gandevi", "Chikhli", "Vansda", "Jalalpore"] },
      { "name": "Panchmahal", "cities": ["Panchmahal", "Godhra", "Halol", "Kalol", "Shehra", "Pavagadh"] },
      { "name": "Panchmahal (Godhra)", "cities": ["Panchmahal (Godhra)", "Godhra", "Halol"] },
      { "name": "Patan", "cities": ["Patan", "Siddhpur", "Radhanpur", "Chanasma", "Harij"] },
      { "name": "Porbandar", "cities": ["Porbandar", "Ranavav", "Kutiyana", "Madhavpur"] },
      { "name": "Rajkot", "cities": ["Rajkot", "Gondal", "Jetpur", "Dhoraji", "Upleta", "Jasdan", "Metoda"] },
      { "name": "Sabarkantha", "cities": ["Sabarkantha", "Himatnagar", "Idar", "Prantij", "Talod", "Khedbrahma"] },
      { "name": "Sabarkantha (Himmatnagar)", "cities": ["Sabarkantha (Himmatnagar)", "Himatnagar", "Idar"] },
      { "name": "Surat", "cities": ["Surat", "Bardoli", "Kamrej", "Olpad", "Hazira", "Mandvi", "Mahuva"] },
      { "name": "Surendranagar", "cities": ["Surendranagar", "Wadhwan", "Dhrangadhra", "Limbdi", "Chotila", "Thangadh"] },
      { "name": "Tapi", "cities": ["Tapi", "Vyara", "Songadh", "Valod", "Uchchhal"] },
      { "name": "Tapi (Vyara)", "cities": ["Tapi (Vyara)", "Vyara", "Songadh"] },
      { "name": "Vadodara", "cities": ["Vadodara", "Padra", "Karjan", "Dabhoi", "Savli", "Waghodia", "Shinor"] },
      { "name": "Valsad", "cities": ["Valsad", "Vapi", "Pardi", "Umargam", "Dharampur", "Kaprada"] }
    ]
  },
  {
    "state": "Haryana",
    "type": "State",
    "districts": [
      {
        "name": "Ambala",
        "cities": [
          "Ambala",
          "Ambala Cantt",
          "Barara",
          "Naraingarh"
        ]
      },
      {
        "name": "Bhiwani",
        "cities": [
          "Bhiwani"
        ]
      },
      {
        "name": "Charkhi Dadri",
        "cities": [
          "Charkhi Dadri"
        ]
      },
      {
        "name": "Faridabad",
        "cities": [
          "Badkhal",
          "Ballabhgarh",
          "Faridabad",
          "NIT Faridabad"
        ]
      },
      {
        "name": "Fatehabad",
        "cities": [
          "Fatehabad"
        ]
      },
      {
        "name": "Gurgaon",
        "cities": [
          "Gurgaon"
        ]
      },
      {
        "name": "Gurugram",
        "cities": [
          "Cyber City",
          "Gurugram",
          "Manesar",
          "Pataudi",
          "Sohna"
        ]
      },
      {
        "name": "Hisar",
        "cities": [
          "Barwala",
          "Hansi",
          "Hisar",
          "Narnaund",
          "Uklana"
        ]
      },
      {
        "name": "Jhajjar",
        "cities": [
          "Jhajjar"
        ]
      },
      {
        "name": "Jind",
        "cities": [
          "Jind"
        ]
      },
      {
        "name": "Kaithal",
        "cities": [
          "Kaithal"
        ]
      },
      {
        "name": "Karnal",
        "cities": [
          "Assandh",
          "Gharaunda",
          "Indri",
          "Karnal",
          "Nilokheri"
        ]
      },
      {
        "name": "Kurukshetra",
        "cities": [
          "Kurukshetra"
        ]
      },
      {
        "name": "Mahendragarh",
        "cities": [
          "Mahendragarh"
        ]
      },
      {
        "name": "Mewat",
        "cities": [
          "Mewat"
        ]
      },
      {
        "name": "Palwal",
        "cities": [
          "Palwal"
        ]
      },
      {
        "name": "Panchkula",
        "cities": [
          "Kalka",
          "Panchkula",
          "Pinjore",
          "Raipur Rani"
        ]
      },
      {
        "name": "Panipat",
        "cities": [
          "Bapoli",
          "Israna",
          "Panipat",
          "Samalkha"
        ]
      },
      {
        "name": "Rewari",
        "cities": [
          "Rewari"
        ]
      },
      {
        "name": "Rohtak",
        "cities": [
          "Kalanaur",
          "Meham",
          "Rohtak",
          "Sampla"
        ]
      },
      {
        "name": "Sirsa",
        "cities": [
          "Sirsa"
        ]
      },
      {
        "name": "Sonipat",
        "cities": [
          "Ganaur",
          "Gohana",
          "Kharkhoda",
          "Kundli",
          "Sonipat"
        ]
      },
      {
        "name": "Yamunanagar",
        "cities": [
          "Yamunanagar"
        ]
      }
    ]
  },
  {
    "state": "Himachal Pradesh",
    "type": "State",
    "districts": [
      {
        "name": "Bilaspur",
        "cities": [
          "Bilaspur"
        ]
      },
      {
        "name": "Chamba",
        "cities": [
          "Chamba"
        ]
      },
      {
        "name": "Hamirpur",
        "cities": [
          "Hamirpur"
        ]
      },
      {
        "name": "Kangra",
        "cities": [
          "Dharamshala",
          "Kangra",
          "McLeod Ganj",
          "Nagrota Bagwan",
          "Nurpur",
          "Palampur"
        ]
      },
      {
        "name": "Kinnaur",
        "cities": [
          "Kinnaur"
        ]
      },
      {
        "name": "Kullu",
        "cities": [
          "Anni",
          "Banjar",
          "Kullu",
          "Manali",
          "Naggar"
        ]
      },
      {
        "name": "Lahaul &amp; Spiti",
        "cities": [
          "Lahaul &amp; Spiti"
        ]
      },
      {
        "name": "Mandi",
        "cities": [
          "Jogindernagar",
          "Karsog",
          "Mandi",
          "Sarkaghat",
          "Sundernagar"
        ]
      },
      {
        "name": "Shimla",
        "cities": [
          "Chopal",
          "Kufri",
          "Rampur",
          "Rohru",
          "Shimla",
          "Theog"
        ]
      },
      {
        "name": "Sirmaur (Sirmour)",
        "cities": [
          "Sirmaur (Sirmour)"
        ]
      },
      {
        "name": "Solan",
        "cities": [
          "Baddi",
          "Kandaghat",
          "Kasauli",
          "Nalagarh",
          "Solan"
        ]
      },
      {
        "name": "Una",
        "cities": [
          "Amb",
          "Gagret",
          "Haroli",
          "Mehatpur",
          "Una"
        ]
      }
    ]
  },
  {
    "state": "Jammu and Kashmir",
    "type": "Union Territory",
    "districts": [
      {
        "name": "Anantnag",
        "cities": [
          "Anantnag",
          "Bijbehara",
          "Dooru",
          "Kokernag",
          "Pahalgam"
        ]
      },
      {
        "name": "Bandipore",
        "cities": [
          "Bandipore"
        ]
      },
      {
        "name": "Baramulla",
        "cities": [
          "Baramulla",
          "Gulmarg",
          "Pattan",
          "Sopore",
          "Uri"
        ]
      },
      {
        "name": "Budgam",
        "cities": [
          "Budgam"
        ]
      },
      {
        "name": "Doda",
        "cities": [
          "Doda"
        ]
      },
      {
        "name": "Ganderbal",
        "cities": [
          "Ganderbal"
        ]
      },
      {
        "name": "Jammu",
        "cities": [
          "Akhnoor",
          "Bishnah",
          "Jammu",
          "Nagrota",
          "RS Pura"
        ]
      },
      {
        "name": "Kargil",
        "cities": [
          "Kargil"
        ]
      },
      {
        "name": "Kathua",
        "cities": [
          "Basholi",
          "Billawar",
          "Hiranagar",
          "Kathua"
        ]
      },
      {
        "name": "Kishtwar",
        "cities": [
          "Kishtwar"
        ]
      },
      {
        "name": "Kulgam",
        "cities": [
          "Kulgam"
        ]
      },
      {
        "name": "Kupwara",
        "cities": [
          "Kupwara"
        ]
      },
      {
        "name": "Leh",
        "cities": [
          "Leh"
        ]
      },
      {
        "name": "Poonch",
        "cities": [
          "Poonch"
        ]
      },
      {
        "name": "Pulwama",
        "cities": [
          "Pulwama"
        ]
      },
      {
        "name": "Rajouri",
        "cities": [
          "Rajouri"
        ]
      },
      {
        "name": "Ramban",
        "cities": [
          "Ramban"
        ]
      },
      {
        "name": "Reasi",
        "cities": [
          "Reasi"
        ]
      },
      {
        "name": "Samba",
        "cities": [
          "Samba"
        ]
      },
      {
        "name": "Shopian",
        "cities": [
          "Shopian"
        ]
      },
      {
        "name": "Srinagar",
        "cities": [
          "Dal Lake Area",
          "Hazratbal",
          "Lal Chowk",
          "Soura",
          "Srinagar"
        ]
      },
      {
        "name": "Udhampur",
        "cities": [
          "Chenani",
          "Majalta",
          "Ramnagar",
          "Udhampur"
        ]
      }
    ]
  },
  {
    "state": "Jharkhand",
    "type": "State",
    "districts": [
      {
        "name": "Bokaro",
        "cities": [
          "Bermo",
          "Bokaro Steel City",
          "Chas",
          "Gomia",
          "Phusro"
        ]
      },
      {
        "name": "Chatra",
        "cities": [
          "Chatra"
        ]
      },
      {
        "name": "Deoghar",
        "cities": [
          "Deoghar",
          "Jasidih",
          "Madhupur",
          "Palojori",
          "Sarath"
        ]
      },
      {
        "name": "Dhanbad",
        "cities": [
          "Chirkunda",
          "Dhanbad",
          "Jharia",
          "Katras",
          "Nirsa",
          "Sindri"
        ]
      },
      {
        "name": "Dumka",
        "cities": [
          "Dumka"
        ]
      },
      {
        "name": "East Singhbhum",
        "cities": [
          "Ghatshila",
          "Jamshedpur",
          "Jugsalai",
          "Mango",
          "Potka"
        ]
      },
      {
        "name": "Garhwa",
        "cities": [
          "Garhwa"
        ]
      },
      {
        "name": "Giridih",
        "cities": [
          "Giridih"
        ]
      },
      {
        "name": "Godda",
        "cities": [
          "Godda"
        ]
      },
      {
        "name": "Gumla",
        "cities": [
          "Gumla"
        ]
      },
      {
        "name": "Hazaribag",
        "cities": [
          "Hazaribag"
        ]
      },
      {
        "name": "Hazaribagh",
        "cities": [
          "Barhi",
          "Barkagaon",
          "Chauparan",
          "Hazaribagh"
        ]
      },
      {
        "name": "Jamtara",
        "cities": [
          "Jamtara"
        ]
      },
      {
        "name": "Khunti",
        "cities": [
          "Khunti"
        ]
      },
      {
        "name": "Koderma",
        "cities": [
          "Koderma"
        ]
      },
      {
        "name": "Latehar",
        "cities": [
          "Latehar"
        ]
      },
      {
        "name": "Lohardaga",
        "cities": [
          "Lohardaga"
        ]
      },
      {
        "name": "Pakur",
        "cities": [
          "Pakur"
        ]
      },
      {
        "name": "Palamu",
        "cities": [
          "Palamu"
        ]
      },
      {
        "name": "Ramgarh",
        "cities": [
          "Ramgarh"
        ]
      },
      {
        "name": "Ranchi",
        "cities": [
          "Bundu",
          "Hatia",
          "Kanke",
          "Namkum",
          "Ormanjhi",
          "Ranchi"
        ]
      },
      {
        "name": "Sahibganj",
        "cities": [
          "Sahibganj"
        ]
      },
      {
        "name": "Seraikela-Kharsawan",
        "cities": [
          "Seraikela-Kharsawan"
        ]
      },
      {
        "name": "Simdega",
        "cities": [
          "Simdega"
        ]
      },
      {
        "name": "West Singhbhum",
        "cities": [
          "West Singhbhum"
        ]
      }
    ]
  },
  {
    "state": "Karnataka",
    "type": "State",
    "districts": [
      {
        "name": "Bagalkot",
        "cities": [
          "Bagalkot",
          "Badami",
          "Hunagunda",
          "Jamakhandi",
          "Mudhol"
        ]
      },
      {
        "name": "Ballari",
        "cities": [
          "Ballari",
          "Kampli",
          "Kurugodu",
          "Sandur",
          "Siruguppa"
        ]
      },
      {
        "name": "Ballari (Bellary)",
        "cities": [
          "Ballari (Bellary)"
        ]
      },
      {
        "name": "Belagavi",
        "cities": [
          "Belagavi",
          "Athani",
          "Bailhongal",
          "Chikkodi",
          "Gokak",
          "Nipani"
        ]
      },
      {
        "name": "Belagavi (Belgaum)",
        "cities": [
          "Belagavi (Belgaum)"
        ]
      },
      {
        "name": "Bengaluru (Bangalore) Rural",
        "cities": [
          "Bengaluru (Bangalore) Rural"
        ]
      },
      {
        "name": "Bengaluru (Bangalore) Urban",
        "cities": [
          "Bengaluru (Bangalore) Urban"
        ]
      },
      {
        "name": "Bengaluru Rural",
        "cities": [
          "Devanahalli",
          "Doddaballapura",
          "Hoskote",
          "Nelamangala"
        ]
      },
      {
        "name": "Bengaluru Urban",
        "cities": [
          "Bengaluru",
          "Electronic City",
          "Indiranagar",
          "Jayanagar",
          "Koramangala",
          "Whitefield",
          "Yelahanka"
        ]
      },
      {
        "name": "Bidar",
        "cities": [
          "Bidar",
          "Basavakalyan",
          "Bhalki",
          "Homnabad"
        ]
      },
      {
        "name": "Chamarajanagar",
        "cities": [
          "Chamarajanagar",
          "Gundlupet",
          "Kollegal",
          "Yelandur"
        ]
      },
      {
        "name": "Chikballapur",
        "cities": [
          "Chikballapur"
        ]
      },
      {
        "name": "Chikkaballapur",
        "cities": [
          "Chikkaballapur",
          "Bagepalli",
          "Chintamani",
          "Gauribidanur"
        ]
      },
      {
        "name": "Chikkamagaluru",
        "cities": [
          "Chikkamagaluru",
          "Kadur",
          "Koppa",
          "Mudigere",
          "Sringeri",
          "Tarikere"
        ]
      },
      {
        "name": "Chikkamagaluru (Chikmagalur)",
        "cities": [
          "Chikkamagaluru (Chikmagalur)"
        ]
      },
      {
        "name": "Chitradurga",
        "cities": [
          "Chitradurga",
          "Challakere",
          "Hiriyur",
          "Holalkere",
          "Hosadurga"
        ]
      },
      {
        "name": "Dakshina Kannada",
        "cities": [
          "Mangaluru",
          "Bantwal",
          "Belthangady",
          "Moodbidri",
          "Puttur",
          "Sullia"
        ]
      },
      {
        "name": "Davanagere",
        "cities": [
          "Davanagere",
          "Harihar",
          "Honnali",
          "Channagiri"
        ]
      },
      {
        "name": "Davangere",
        "cities": [
          "Davangere"
        ]
      },
      {
        "name": "Dharwad",
        "cities": [
          "Dharwad",
          "Hubballi",
          "Kalghatgi",
          "Kundgol",
          "Navalgund"
        ]
      },
      {
        "name": "Gadag",
        "cities": [
          "Gadag",
          "Mundargi",
          "Nargund",
          "Ron",
          "Shirahatti"
        ]
      },
      {
        "name": "Hassan",
        "cities": [
          "Hassan",
          "Alur",
          "Arsikere",
          "Belur",
          "Channarayapatna",
          "Holenarasipura",
          "Sakleshpur"
        ]
      },
      {
        "name": "Haveri",
        "cities": [
          "Haveri",
          "Byadgi",
          "Hangal",
          "Hirekerur",
          "Ranebennur",
          "Shiggaon"
        ]
      },
      {
        "name": "Kalaburagi",
        "cities": [
          "Kalaburagi",
          "Afzalpur",
          "Aland",
          "Chincholi",
          "Chittapur",
          "Jewargi",
          "Sedam"
        ]
      },
      {
        "name": "Kalaburagi (Gulbarga)",
        "cities": [
          "Kalaburagi (Gulbarga)"
        ]
      },
      {
        "name": "Kodagu",
        "cities": [
          "Madikeri",
          "Somwarpet",
          "Virajpet"
        ]
      },
      {
        "name": "Kolar",
        "cities": [
          "Kolar",
          "Bangarapet",
          "Malur",
          "Mulbagal",
          "Srinivaspur"
        ]
      },
      {
        "name": "Koppal",
        "cities": [
          "Koppal",
          "Gangawati",
          "Kushtagi",
          "Yelburga"
        ]
      },
      {
        "name": "Mandya",
        "cities": [
          "Mandya",
          "Maddur",
          "Malavalli",
          "Nagamangala",
          "Pandavapura",
          "Srirangapatna"
        ]
      },
      {
        "name": "Mysuru",
        "cities": [
          "Mysuru",
          "Hunsur",
          "Krishnarajanagara",
          "Nanjangud",
          "Piriyapatna",
          "Tirumakudalu Narasipura"
        ]
      },
      {
        "name": "Mysuru (Mysore)",
        "cities": [
          "Mysuru (Mysore)"
        ]
      },
      {
        "name": "Raichur",
        "cities": [
          "Raichur",
          "Devadurga",
          "Lingsugur",
          "Manvi",
          "Sindhanur"
        ]
      },
      {
        "name": "Ramanagara",
        "cities": [
          "Ramanagara",
          "Channapatna",
          "Kanakapura",
          "Magadi"
        ]
      },
      {
        "name": "Shivamogga",
        "cities": [
          "Shivamogga",
          "Bhadravati",
          "Hosanagara",
          "Sagara",
          "Shikaripura",
          "Soraba",
          "Thirthahalli"
        ]
      },
      {
        "name": "Shivamogga (Shimoga)",
        "cities": [
          "Shivamogga (Shimoga)"
        ]
      },
      {
        "name": "Tumakuru",
        "cities": [
          "Tumakuru",
          "Chikkanayakanahalli",
          "Gubbi",
          "Koratagere",
          "Kunigal",
          "Madhugiri",
          "Pavagada",
          "Sira",
          "Tiptur",
          "Turuvekere"
        ]
      },
      {
        "name": "Tumakuru (Tumkur)",
        "cities": [
          "Tumakuru (Tumkur)"
        ]
      },
      {
        "name": "Udupi",
        "cities": [
          "Udupi",
          "Karkala",
          "Kundapura"
        ]
      },
      {
        "name": "Uttara Kannada",
        "cities": [
          "Karwar",
          "Ankola",
          "Bhatkal",
          "Haliyal",
          "Honnavar",
          "Kumta",
          "Mundgod",
          "Siddapur",
          "Sirsi",
          "Supa",
          "Yellapur"
        ]
      },
      {
        "name": "Uttara Kannada (Karwar)",
        "cities": [
          "Uttara Kannada (Karwar)"
        ]
      },
      {
        "name": "Vijayanagara",
        "cities": [
          "Hosapete",
          "Harapanahalli",
          "Hoovina Hadagali",
          "Hagaribommanahalli",
          "Kotturu",
          "Kudligi"
        ]
      },
      {
        "name": "Vijayapura",
        "cities": [
          "Vijayapura",
          "Basavana Bagevadi",
          "Indi",
          "Muddebihal",
          "Sindagi"
        ]
      },
      {
        "name": "Vijayapura (Bijapur)",
        "cities": [
          "Vijayapura (Bijapur)"
        ]
      },
      {
        "name": "Yadgir",
        "cities": [
          "Yadgir",
          "Shahapur",
          "Shorapur"
        ]
      }
    ]
  },
  {
    "state": "Kerala",
    "type": "State",
    "districts": [
      {
        "name": "Alappuzha",
        "cities": [
          "Alappuzha",
          "Chengannur",
          "Cherthala",
          "Kayamkulam",
          "Mavelikkara"
        ]
      },
      {
        "name": "Ernakulam",
        "cities": [
          "Aluva",
          "Angamaly",
          "Ernakulam",
          "Fort Kochi",
          "Kakkanad",
          "Kochi",
          "Muvattupuzha",
          "Perumbavoor"
        ]
      },
      {
        "name": "Idukki",
        "cities": [
          "Idukki"
        ]
      },
      {
        "name": "Kannur",
        "cities": [
          "Kannur",
          "Mattannur",
          "Payyanur",
          "Taliparamba",
          "Thalassery"
        ]
      },
      {
        "name": "Kasaragod",
        "cities": [
          "Kasaragod"
        ]
      },
      {
        "name": "Kollam",
        "cities": [
          "Karunagappally",
          "Kollam",
          "Kottarakkara",
          "Paravur",
          "Punalur"
        ]
      },
      {
        "name": "Kottayam",
        "cities": [
          "Changanassery",
          "Ettumanoor",
          "Kottayam",
          "Pala",
          "Vaikom"
        ]
      },
      {
        "name": "Kozhikode",
        "cities": [
          "Feroke",
          "Koyilandy",
          "Kozhikode",
          "Ramanattukara",
          "Vadakara"
        ]
      },
      {
        "name": "Malappuram",
        "cities": [
          "Kottakkal",
          "Malappuram",
          "Manjeri",
          "Perinthalmanna",
          "Ponnani",
          "Tirur"
        ]
      },
      {
        "name": "Palakkad",
        "cities": [
          "Chittur",
          "Mannarkkad",
          "Ottapalam",
          "Palakkad",
          "Shornur"
        ]
      },
      {
        "name": "Pathanamthitta",
        "cities": [
          "Pathanamthitta"
        ]
      },
      {
        "name": "Thiruvananthapuram",
        "cities": [
          "Attingal",
          "Kazhakoottam",
          "Nedumangad",
          "Neyyattinkara",
          "Thiruvananthapuram",
          "Varkala"
        ]
      },
      {
        "name": "Thrissur",
        "cities": [
          "Chalakudy",
          "Guruvayur",
          "Irinjalakuda",
          "Kodungallur",
          "Kunnamkulam",
          "Thrissur"
        ]
      },
      {
        "name": "Wayanad",
        "cities": [
          "Wayanad"
        ]
      }
    ]
  },
  {
    "state": "Ladakh",
    "type": "Union Territory",
    "districts": [
      {
        "name": "Kargil",
        "cities": [
          "Drass",
          "Kargil",
          "Sankoo",
          "Shakar Chiktan",
          "Zanskar"
        ]
      },
      {
        "name": "Leh",
        "cities": [
          "Chushul",
          "Diskit",
          "Leh",
          "Nubra",
          "Nyoma"
        ]
      }
    ]
  },
  {
    "state": "Lakshadweep",
    "type": "Union Territory",
    "districts": [
      {
        "name": "Lakshadweep",
        "cities": [
          "Agatti",
          "Amini",
          "Andrott",
          "Kavaratti",
          "Minicoy"
        ]
      }
    ]
  },
  {
    "state": "Lakshadweep (UT)",
    "type": "State",
    "districts": [
      {
        "name": "Amini",
        "cities": [
          "Amini"
        ]
      },
      {
        "name": "Androth",
        "cities": [
          "Androth"
        ]
      },
      {
        "name": "Bithra",
        "cities": [
          "Bithra"
        ]
      },
      {
        "name": "Chethlath",
        "cities": [
          "Chethlath"
        ]
      },
      {
        "name": "Kadmath",
        "cities": [
          "Kadmath"
        ]
      },
      {
        "name": "Kalpeni",
        "cities": [
          "Kalpeni"
        ]
      },
      {
        "name": "Kavaratti",
        "cities": [
          "Kavaratti"
        ]
      },
      {
        "name": "Kilthan",
        "cities": [
          "Kilthan"
        ]
      },
      {
        "name": "Minicoy",
        "cities": [
          "Minicoy"
        ]
      }
    ]
  },
  {
    "state": "Madhya Pradesh",
    "type": "State",
    "districts": [
      {
        "name": "Alirajpur",
        "cities": [
          "Alirajpur"
        ]
      },
      {
        "name": "Anuppur",
        "cities": [
          "Anuppur"
        ]
      },
      {
        "name": "Ashoknagar",
        "cities": [
          "Ashoknagar"
        ]
      },
      {
        "name": "Balaghat",
        "cities": [
          "Balaghat"
        ]
      },
      {
        "name": "Barwani",
        "cities": [
          "Barwani"
        ]
      },
      {
        "name": "Betul",
        "cities": [
          "Betul"
        ]
      },
      {
        "name": "Bhind",
        "cities": [
          "Bhind"
        ]
      },
      {
        "name": "Bhopal",
        "cities": [
          "Bairagarh",
          "Berasia",
          "Bhopal",
          "Govindpura",
          "Kolar"
        ]
      },
      {
        "name": "Burhanpur",
        "cities": [
          "Burhanpur"
        ]
      },
      {
        "name": "Chhatarpur",
        "cities": [
          "Chhatarpur"
        ]
      },
      {
        "name": "Chhindwara",
        "cities": [
          "Chhindwara"
        ]
      },
      {
        "name": "Damoh",
        "cities": [
          "Damoh"
        ]
      },
      {
        "name": "Datia",
        "cities": [
          "Datia"
        ]
      },
      {
        "name": "Dewas",
        "cities": [
          "Bagli",
          "Dewas",
          "Kannod",
          "Khategaon",
          "Sonkatch"
        ]
      },
      {
        "name": "Dhar",
        "cities": [
          "Dhar"
        ]
      },
      {
        "name": "Dindori",
        "cities": [
          "Dindori"
        ]
      },
      {
        "name": "Guna",
        "cities": [
          "Guna"
        ]
      },
      {
        "name": "Gwalior",
        "cities": [
          "Bhitarwar",
          "Dabra",
          "Gwalior",
          "Lashkar",
          "Morar"
        ]
      },
      {
        "name": "Harda",
        "cities": [
          "Harda"
        ]
      },
      {
        "name": "Hoshangabad",
        "cities": [
          "Hoshangabad"
        ]
      },
      {
        "name": "Indore",
        "cities": [
          "Depalpur",
          "Hatod",
          "Indore",
          "Mhow",
          "Rau",
          "Sanwer"
        ]
      },
      {
        "name": "Jabalpur",
        "cities": [
          "Jabalpur",
          "Panagar",
          "Patan",
          "Shahpura",
          "Sihora"
        ]
      },
      {
        "name": "Jhabua",
        "cities": [
          "Jhabua"
        ]
      },
      {
        "name": "Katni",
        "cities": [
          "Katni"
        ]
      },
      {
        "name": "Khandwa",
        "cities": [
          "Khandwa"
        ]
      },
      {
        "name": "Khargone",
        "cities": [
          "Khargone"
        ]
      },
      {
        "name": "Mandla",
        "cities": [
          "Mandla"
        ]
      },
      {
        "name": "Mandsaur",
        "cities": [
          "Mandsaur"
        ]
      },
      {
        "name": "Morena",
        "cities": [
          "Morena"
        ]
      },
      {
        "name": "Narsinghpur",
        "cities": [
          "Narsinghpur"
        ]
      },
      {
        "name": "Neemuch",
        "cities": [
          "Neemuch"
        ]
      },
      {
        "name": "Panna",
        "cities": [
          "Panna"
        ]
      },
      {
        "name": "Raisen",
        "cities": [
          "Raisen"
        ]
      },
      {
        "name": "Rajgarh",
        "cities": [
          "Rajgarh"
        ]
      },
      {
        "name": "Ratlam",
        "cities": [
          "Alot",
          "Jaora",
          "Piploda",
          "Ratlam",
          "Sailana"
        ]
      },
      {
        "name": "Rewa",
        "cities": [
          "Hanumana",
          "Mangawan",
          "Mauganj",
          "Rewa",
          "Teonthar"
        ]
      },
      {
        "name": "Sagar",
        "cities": [
          "Bina",
          "Deori",
          "Garhakota",
          "Khurai",
          "Rehli",
          "Sagar"
        ]
      },
      {
        "name": "Satna",
        "cities": [
          "Amarpatan",
          "Maihar",
          "Nagod",
          "Rampur Baghelan",
          "Satna"
        ]
      },
      {
        "name": "Sehore",
        "cities": [
          "Sehore"
        ]
      },
      {
        "name": "Seoni",
        "cities": [
          "Seoni"
        ]
      },
      {
        "name": "Shahdol",
        "cities": [
          "Shahdol"
        ]
      },
      {
        "name": "Shajapur",
        "cities": [
          "Shajapur"
        ]
      },
      {
        "name": "Sheopur",
        "cities": [
          "Sheopur"
        ]
      },
      {
        "name": "Shivpuri",
        "cities": [
          "Shivpuri"
        ]
      },
      {
        "name": "Sidhi",
        "cities": [
          "Sidhi"
        ]
      },
      {
        "name": "Singrauli",
        "cities": [
          "Singrauli"
        ]
      },
      {
        "name": "Tikamgarh",
        "cities": [
          "Tikamgarh"
        ]
      },
      {
        "name": "Ujjain",
        "cities": [
          "Badnagar",
          "Khachrod",
          "Mahidpur",
          "Nagda",
          "Tarana",
          "Ujjain"
        ]
      },
      {
        "name": "Umaria",
        "cities": [
          "Umaria"
        ]
      },
      {
        "name": "Vidisha",
        "cities": [
          "Vidisha"
        ]
      }
    ]
  },
  {
    "state": "Maharashtra",
    "type": "State",
    "districts": [
      { "name": "Ahmednagar", "cities": ["Ahmednagar", "Shirdi", "Sangamner", "Kopargaon", "Shrirampur", "Rahata"] },
      { "name": "Akola", "cities": ["Akola", "Akot", "Balapur", "Murtizapur", "Telhara"] },
      { "name": "Amravati", "cities": ["Amravati", "Achalpur", "Warud", "Morshi", "Chandur Bazar", "Anjangaon"] },
      { "name": "Aurangabad", "cities": ["Aurangabad", "Paithan", "Kannad", "Vaijapur", "Gangapur"] },
      { "name": "Beed", "cities": ["Beed", "Parli", "Ambajogai", "Georai", "Majalgaon"] },
      { "name": "Bhandara", "cities": ["Bhandara", "Tumsar", "Pauni", "Sakoli", "Mohadi"] },
      { "name": "Buldhana", "cities": ["Buldhana", "Khamgaon", "Malkapur", "Shegaon", "Chikhli", "Mehkar"] },
      { "name": "Chandrapur", "cities": ["Chandrapur", "Ballarpur", "Warora", "Bhadravati", "Brahmapuri", "Rajura"] },
      { "name": "Chhatrapati Sambhajinagar", "cities": ["Chhatrapati Sambhajinagar", "Paithan", "Waluj", "Sillod", "Kannad"] },
      { "name": "Dharashiv", "cities": ["Dharashiv", "Tuljapur", "Omerga", "Kalamb", "Paranda"] },
      { "name": "Dhule", "cities": ["Dhule", "Shirpur", "Dondaicha", "Sakri", "Sindkheda"] },
      { "name": "Gadchiroli", "cities": ["Gadchiroli", "Aheri", "Desaiganj", "Armori", "Chamorshi"] },
      { "name": "Gondia", "cities": ["Gondia", "Tirora", "Amgaon", "Deori", "Arjuni Morgaon"] },
      { "name": "Hingoli", "cities": ["Hingoli", "Basmath", "Kalamnuri", "Aundha Nagnath", "Sengaon"] },
      { "name": "Jalgaon", "cities": ["Jalgaon", "Bhusawal", "Chalisgaon", "Amalner", "Pachora", "Chopda"] },
      { "name": "Jalna", "cities": ["Jalna", "Ambad", "Bhokardan", "Partur", "Badnapur"] },
      { "name": "Kolhapur", "cities": ["Kolhapur", "Ichalkaranji", "Jaysingpur", "Kagal", "Gadhinglaj", "Panhala"] },
      { "name": "Latur", "cities": ["Latur", "Udgir", "Ausa", "Nilanga", "Ahmedpur", "Chakur"] },
      { "name": "Mumbai City", "cities": ["Mumbai City", "Colaba", "Dadar", "Byculla", "Lower Parel", "Worli", "Fort"] },
      { "name": "Mumbai Suburban", "cities": ["Mumbai Suburban", "Andheri", "Bandra", "Borivali", "Kurla", "Malad", "Powai", "Thane West"] },
      { "name": "Nagpur", "cities": ["Nagpur", "Kamptee", "Katol", "Umred", "Ramtek", "Hingna", "Wardha Road"] },
      { "name": "Nanded", "cities": ["Nanded", "Deglur", "Kinwat", "Mukhed", "Bhokar", "Hadgaon"] },
      { "name": "Nandurbar", "cities": ["Nandurbar", "Shahada", "Taloda", "Navapur", "Akkalkuwa"] },
      { "name": "Nashik", "cities": ["Nashik", "Malegaon", "Igatpuri", "Sinnar", "Trimbakeshwar", "Manmad", "Yeola"] },
      { "name": "Osmanabad", "cities": ["Osmanabad", "Tuljapur", "Omerga", "Bhum", "Kalamb"] },
      { "name": "Palghar", "cities": ["Palghar", "Vasai", "Virar", "Boisar", "Dahanu", "Wada", "Jawhar"] },
      { "name": "Parbhani", "cities": ["Parbhani", "Gangakhed", "Jintur", "Sailu", "Purna"] },
      { "name": "Pune", "cities": ["Pune", "Pimpri-Chinchwad", "Hinjewadi", "Lonavala", "Baramati", "Talegaon", "Shirur", "Junnar"] },
      { "name": "Raigad", "cities": ["Raigad", "Panvel", "Alibag", "Khopoli", "Karjat", "Mahad", "Uran", "Pen"] },
      { "name": "Ratnagiri", "cities": ["Ratnagiri", "Chiplun", "Khed", "Dapoli", "Rajapur", "Lanja"] },
      { "name": "Sangli", "cities": ["Sangli", "Miraj", "Islampur", "Vita", "Tasgaon", "Jat"] },
      { "name": "Satara", "cities": ["Satara", "Karad", "Phaltan", "Wai", "Mahabaleshwar", "Panchgani"] },
      { "name": "Sindhudurg", "cities": ["Sindhudurg", "Kudal", "Sawantwadi", "Kankavli", "Malvan", "Vengurla"] },
      { "name": "Solapur", "cities": ["Solapur", "Pandharpur", "Barshi", "Akkalkot", "Sangola", "Kurduwadi"] },
      { "name": "Thane", "cities": ["Thane", "Kalyan", "Dombivli", "Bhiwandi", "Ulhasnagar", "Ambernath", "Badlapur", "Mira-Bhayandar"] },
      { "name": "Wardha", "cities": ["Wardha", "Hinganghat", "Arvi", "Deoli", "Pulgaon", "Sewagram"] },
      { "name": "Washim", "cities": ["Washim", "Karanja", "Risod", "Mangrulpir", "Malegaon"] },
      { "name": "Yavatmal", "cities": ["Yavatmal", "Pusad", "Wani", "Digras", "Umarkhed", "Arni"] }
    ]
  },
  {
    "state": "Manipur",
    "type": "State",
    "districts": [
      {
        "name": "Bishnupur",
        "cities": [
          "Bishnupur"
        ]
      },
      {
        "name": "Chandel",
        "cities": [
          "Chandel"
        ]
      },
      {
        "name": "Churachandpur",
        "cities": [
          "Churachandpur",
          "Singngat",
          "Thanlon",
          "Tuibong"
        ]
      },
      {
        "name": "Imphal East",
        "cities": [
          "Heingang",
          "Keirao",
          "Porompat",
          "Sawombung"
        ]
      },
      {
        "name": "Imphal West",
        "cities": [
          "Imphal",
          "Lamphelpat",
          "Lamsang",
          "Patsoi",
          "Wangoi"
        ]
      },
      {
        "name": "Jiribam",
        "cities": [
          "Jiribam"
        ]
      },
      {
        "name": "Kakching",
        "cities": [
          "Kakching"
        ]
      },
      {
        "name": "Kamjong",
        "cities": [
          "Kamjong"
        ]
      },
      {
        "name": "Kangpokpi",
        "cities": [
          "Kangpokpi"
        ]
      },
      {
        "name": "Noney",
        "cities": [
          "Noney"
        ]
      },
      {
        "name": "Pherzawl",
        "cities": [
          "Pherzawl"
        ]
      },
      {
        "name": "Senapati",
        "cities": [
          "Senapati"
        ]
      },
      {
        "name": "Tamenglong",
        "cities": [
          "Tamenglong"
        ]
      },
      {
        "name": "Tengnoupal",
        "cities": [
          "Tengnoupal"
        ]
      },
      {
        "name": "Thoubal",
        "cities": [
          "Kakching",
          "Lilong",
          "Thoubal",
          "Yairipok"
        ]
      },
      {
        "name": "Ukhrul",
        "cities": [
          "Ukhrul"
        ]
      }
    ]
  },
  {
    "state": "Meghalaya",
    "type": "State",
    "districts": [
      {
        "name": "East Garo Hills",
        "cities": [
          "East Garo Hills"
        ]
      },
      {
        "name": "East Jaintia Hills",
        "cities": [
          "East Jaintia Hills"
        ]
      },
      {
        "name": "East Khasi Hills",
        "cities": [
          "Cherrapunji",
          "Mawsynram",
          "Pynursla",
          "Shillong"
        ]
      },
      {
        "name": "North Garo Hills",
        "cities": [
          "North Garo Hills"
        ]
      },
      {
        "name": "Ri Bhoi",
        "cities": [
          "Ri Bhoi"
        ]
      },
      {
        "name": "Ri-Bhoi",
        "cities": [
          "Byrnihat",
          "Nongpoh",
          "Umsning"
        ]
      },
      {
        "name": "South Garo Hills",
        "cities": [
          "South Garo Hills"
        ]
      },
      {
        "name": "South West Garo Hills ",
        "cities": [
          "South West Garo Hills "
        ]
      },
      {
        "name": "South West Khasi Hills",
        "cities": [
          "South West Khasi Hills"
        ]
      },
      {
        "name": "West Garo Hills",
        "cities": [
          "Dalu",
          "Phulbari",
          "Tikrikilla",
          "Tura"
        ]
      },
      {
        "name": "West Jaintia Hills",
        "cities": [
          "Amlarem",
          "Jowai",
          "Thadlaskein"
        ]
      },
      {
        "name": "West Khasi Hills",
        "cities": [
          "West Khasi Hills"
        ]
      }
    ]
  },
  {
    "state": "Mizoram",
    "type": "State",
    "districts": [
      {
        "name": "Aizawl",
        "cities": [
          "Aizawl",
          "Durtlang",
          "Sairang",
          "Tanhril"
        ]
      },
      {
        "name": "Champhai",
        "cities": [
          "Champhai",
          "Khawbung",
          "Ngopa"
        ]
      },
      {
        "name": "Kolasib",
        "cities": [
          "Kolasib"
        ]
      },
      {
        "name": "Lawngtlai",
        "cities": [
          "Lawngtlai"
        ]
      },
      {
        "name": "Lunglei",
        "cities": [
          "Hnahthial",
          "Lunglei",
          "Tlabung"
        ]
      },
      {
        "name": "Mamit",
        "cities": [
          "Mamit"
        ]
      },
      {
        "name": "Saiha",
        "cities": [
          "Saiha"
        ]
      },
      {
        "name": "Serchhip",
        "cities": [
          "Serchhip"
        ]
      }
    ]
  },
  {
    "state": "Nagaland",
    "type": "State",
    "districts": [
      {
        "name": "Dimapur",
        "cities": [
          "Chumukedima",
          "Dimapur",
          "Medziphema",
          "Niuland"
        ]
      },
      {
        "name": "Kiphire",
        "cities": [
          "Kiphire"
        ]
      },
      {
        "name": "Kohima",
        "cities": [
          "Chiephobozou",
          "Jakhama",
          "Kohima",
          "Tseminyu"
        ]
      },
      {
        "name": "Longleng",
        "cities": [
          "Longleng"
        ]
      },
      {
        "name": "Mokokchung",
        "cities": [
          "Changtongya",
          "Mangkolemba",
          "Mokokchung",
          "Tuli"
        ]
      },
      {
        "name": "Mon",
        "cities": [
          "Mon"
        ]
      },
      {
        "name": "Peren",
        "cities": [
          "Peren"
        ]
      },
      {
        "name": "Phek",
        "cities": [
          "Phek"
        ]
      },
      {
        "name": "Tuensang",
        "cities": [
          "Tuensang"
        ]
      },
      {
        "name": "Wokha",
        "cities": [
          "Wokha"
        ]
      },
      {
        "name": "Zunheboto",
        "cities": [
          "Zunheboto"
        ]
      }
    ]
  },
  {
    "state": "Odisha",
    "type": "State",
    "districts": [
      { "name": "Angul", "cities": ["Angul", "Talcher", "Athmallik", "Pallahara", "Banarpal"] },
      { "name": "Balangir", "cities": ["Balangir", "Titlagarh", "Patnagarh", "Kantabanji", "Saintala"] },
      { "name": "Balasore", "cities": ["Balasore", "Jaleswar", "Soro", "Nilagiri", "Basta", "Chandipur"] },
      { "name": "Bargarh", "cities": ["Bargarh", "Padampur", "Barpali", "Attabira", "Sohela"] },
      { "name": "Bhadrak", "cities": ["Bhadrak", "Basudevpur", "Dhamnagar", "Chandbali", "Dhamra"] },
      { "name": "Boudh", "cities": ["Boudh", "Harabhanga", "Kantamal"] },
      { "name": "Cuttack", "cities": ["Cuttack", "Athagarh", "Banki", "Choudwar", "Salipur", "Tangi"] },
      { "name": "Deogarh", "cities": ["Deogarh", "Barkote", "Reamal"] },
      { "name": "Dhenkanal", "cities": ["Dhenkanal", "Kamakhyanagar", "Bhuban", "Hindol", "Parjang"] },
      { "name": "Gajapati", "cities": ["Gajapati", "Paralakhemundi", "Kashinagar", "Mohana", "R. Udayagiri"] },
      { "name": "Ganjam", "cities": ["Ganjam", "Berhampur", "Chhatrapur", "Aska", "Bhanjanagar", "Hinjilicut", "Gopalpur"] },
      { "name": "Jagatsinghapur", "cities": ["Jagatsinghapur", "Paradeep", "Tirtol", "Raghunathpur"] },
      { "name": "Jagatsinghpur", "cities": ["Jagatsinghpur", "Paradip", "Erasama", "Balikuda"] },
      { "name": "Jajpur", "cities": ["Jajpur", "Jajpur Road", "Vyasanagar", "Dharmasala", "Sukinda", "Chandikhol"] },
      { "name": "Jharsuguda", "cities": ["Jharsuguda", "Brajarajnagar", "Belpahar", "Lakhanpur"] },
      { "name": "Kalahandi", "cities": ["Kalahandi", "Bhawanipatna", "Junagarh", "Kesinga", "Dharmagarh"] },
      { "name": "Kandhamal", "cities": ["Kandhamal", "Phulbani", "G. Udayagiri", "Baliguda", "Daringbadi"] },
      { "name": "Kendrapara", "cities": ["Kendrapara", "Pattamundai", "Aul", "Rajnagar", "Marshaghai"] },
      { "name": "Kendujhar", "cities": ["Kendujhar", "Barbil", "Joda", "Anandapur", "Champua"] },
      { "name": "Kendujhar (Keonjhar)", "cities": ["Kendujhar (Keonjhar)", "Keonjhar", "Barbil", "Joda"] },
      { "name": "Khordha", "cities": ["Khordha", "Bhubaneswar", "Jatni", "Banpur", "Balugaon", "Tangi"] },
      { "name": "Koraput", "cities": ["Koraput", "Jeypore", "Sunabeda", "Semiliguda", "Kotpad"] },
      { "name": "Malkangiri", "cities": ["Malkangiri", "Balimela", "Chitrakonda", "Kalimela"] },
      { "name": "Mayurbhanj", "cities": ["Mayurbhanj", "Baripada", "Rairangpur", "Karanjia", "Udala", "Betnoti"] },
      { "name": "Nabarangpur", "cities": ["Nabarangpur", "Umerkote", "Jharigaon", "Raighar"] },
      { "name": "Nayagarh", "cities": ["Nayagarh", "Khandapada", "Daspalla", "Ranpur", "Odagaon"] },
      { "name": "Nuapada", "cities": ["Nuapada", "Khariar", "Khariar Road", "Komna", "Sinapali"] },
      { "name": "Puri", "cities": ["Puri", "Konark", "Nimapada", "Pipili", "Satyabadi", "Kakatpur"] },
      { "name": "Rayagada", "cities": ["Rayagada", "Gunupur", "Bissam Cuttack", "Muniguda", "Gudari"] },
      { "name": "Sambalpur", "cities": ["Sambalpur", "Burla", "Hirakud", "Kuchinda", "Rairakhol"] },
      { "name": "Sonepur", "cities": ["Sonepur", "Binka", "Dunguripali", "Tarbha"] },
      { "name": "Subarnapur", "cities": ["Subarnapur", "Sonepur", "Biramaharajpur", "Rampur"] },
      { "name": "Sundargarh", "cities": ["Sundargarh", "Rourkela", "Rajgangpur", "Biramitrapur", "Bonai", "Panposh"] }
    ]
  },
  {
    "state": "Puducherry",
    "type": "Union Territory",
    "districts": [
      {
        "name": "Karaikal",
        "cities": [
          "Karaikal",
          "Kottucherry",
          "Nedungadu",
          "Neravy",
          "Thirunallar"
        ]
      },
      {
        "name": "Mahe",
        "cities": [
          "Chalakara",
          "Mahe",
          "Palloor",
          "Pandakkal"
        ]
      },
      {
        "name": "Puducherry",
        "cities": [
          "Auroville Area",
          "Bahour",
          "Ozhukarai",
          "Puducherry",
          "Villianur"
        ]
      },
      {
        "name": "Yanam",
        "cities": [
          "Agraharam",
          "Farampeta",
          "Guerempeta",
          "Yanam"
        ]
      }
    ]
  },
  {
    "state": "Puducherry (UT)",
    "type": "State",
    "districts": [
      {
        "name": "Karaikal",
        "cities": [
          "Karaikal"
        ]
      },
      {
        "name": "Mahe",
        "cities": [
          "Mahe"
        ]
      },
      {
        "name": "Pondicherry",
        "cities": [
          "Pondicherry"
        ]
      },
      {
        "name": "Yanam",
        "cities": [
          "Yanam"
        ]
      }
    ]
  },
  {
    "state": "Punjab",
    "type": "State",
    "districts": [
      {
        "name": "Amritsar",
        "cities": [
          "Ajnala",
          "Amritsar",
          "Attari",
          "Jandiala Guru",
          "Majitha",
          "Rayya"
        ]
      },
      {
        "name": "Barnala",
        "cities": [
          "Barnala"
        ]
      },
      {
        "name": "Bathinda",
        "cities": [
          "Bathinda",
          "Goniana",
          "Maur",
          "Rampura Phul",
          "Talwandi Sabo"
        ]
      },
      {
        "name": "Faridkot",
        "cities": [
          "Faridkot"
        ]
      },
      {
        "name": "Fatehgarh Sahib",
        "cities": [
          "Fatehgarh Sahib"
        ]
      },
      {
        "name": "Fazilka",
        "cities": [
          "Fazilka"
        ]
      },
      {
        "name": "Ferozepur",
        "cities": [
          "Ferozepur"
        ]
      },
      {
        "name": "Gurdaspur",
        "cities": [
          "Gurdaspur"
        ]
      },
      {
        "name": "Hoshiarpur",
        "cities": [
          "Dasuya",
          "Garhshankar",
          "Hoshiarpur",
          "Mukerian"
        ]
      },
      {
        "name": "Jalandhar",
        "cities": [
          "Goraya",
          "Jalandhar",
          "Nakodar",
          "Phagwara",
          "Phillaur",
          "Shahkot"
        ]
      },
      {
        "name": "Kapurthala",
        "cities": [
          "Kapurthala"
        ]
      },
      {
        "name": "Ludhiana",
        "cities": [
          "Doraha",
          "Jagraon",
          "Khanna",
          "Ludhiana",
          "Raikot",
          "Samrala"
        ]
      },
      {
        "name": "Mansa",
        "cities": [
          "Mansa"
        ]
      },
      {
        "name": "Moga",
        "cities": [
          "Moga"
        ]
      },
      {
        "name": "Muktsar",
        "cities": [
          "Muktsar"
        ]
      },
      {
        "name": "Nawanshahr (Shahid Bhagat Singh Nagar)",
        "cities": [
          "Nawanshahr (Shahid Bhagat Singh Nagar)"
        ]
      },
      {
        "name": "Pathankot",
        "cities": [
          "Dhar Kalan",
          "Narot Jaimal Singh",
          "Pathankot",
          "Sujanpur"
        ]
      },
      {
        "name": "Patiala",
        "cities": [
          "Ghanaur",
          "Nabha",
          "Patiala",
          "Patran",
          "Rajpura",
          "Samana"
        ]
      },
      {
        "name": "Rupnagar",
        "cities": [
          "Rupnagar"
        ]
      },
      {
        "name": "Sahibzada Ajit Singh Nagar (Mohali)",
        "cities": [
          "Sahibzada Ajit Singh Nagar (Mohali)"
        ]
      },
      {
        "name": "Sangrur",
        "cities": [
          "Sangrur"
        ]
      },
      {
        "name": "SAS Nagar (Mohali)",
        "cities": [
          "Dera Bassi",
          "Kharar",
          "Kurali",
          "Mohali",
          "Zirakpur"
        ]
      },
      {
        "name": "Tarn Taran",
        "cities": [
          "Tarn Taran"
        ]
      }
    ]
  },
  {
    "state": "Rajasthan",
    "type": "State",
    "districts": [
      {
        "name": "Ajmer",
        "cities": [
          "Ajmer",
          "Beawar",
          "Kishangarh",
          "Nasirabad",
          "Pushkar"
        ]
      },
      {
        "name": "Alwar",
        "cities": [
          "Alwar",
          "Behror",
          "Bhiwadi",
          "Neemrana",
          "Rajgarh",
          "Tijara"
        ]
      },
      {
        "name": "Banswara",
        "cities": [
          "Banswara"
        ]
      },
      {
        "name": "Baran",
        "cities": [
          "Baran"
        ]
      },
      {
        "name": "Barmer",
        "cities": [
          "Barmer"
        ]
      },
      {
        "name": "Bharatpur",
        "cities": [
          "Bayana",
          "Bharatpur",
          "Deeg",
          "Kaman",
          "Nadbai",
          "Weir"
        ]
      },
      {
        "name": "Bhilwara",
        "cities": [
          "Asind",
          "Bhilwara",
          "Gulabpura",
          "Mandalgarh",
          "Shahpura"
        ]
      },
      {
        "name": "Bikaner",
        "cities": [
          "Bikaner",
          "Dungargarh",
          "Kolayat",
          "Lunkaransar",
          "Nokha"
        ]
      },
      {
        "name": "Bundi",
        "cities": [
          "Bundi"
        ]
      },
      {
        "name": "Chittorgarh",
        "cities": [
          "Chittorgarh"
        ]
      },
      {
        "name": "Churu",
        "cities": [
          "Churu"
        ]
      },
      {
        "name": "Dausa",
        "cities": [
          "Dausa"
        ]
      },
      {
        "name": "Dholpur",
        "cities": [
          "Dholpur"
        ]
      },
      {
        "name": "Dungarpur",
        "cities": [
          "Dungarpur"
        ]
      },
      {
        "name": "Hanumangarh",
        "cities": [
          "Hanumangarh"
        ]
      },
      {
        "name": "Jaipur",
        "cities": [
          "Amer",
          "Bagru",
          "Chomu",
          "Jaipur",
          "Kotputli",
          "Sanganer",
          "Shahpura"
        ]
      },
      {
        "name": "Jaisalmer",
        "cities": [
          "Jaisalmer"
        ]
      },
      {
        "name": "Jalore",
        "cities": [
          "Jalore"
        ]
      },
      {
        "name": "Jhalawar",
        "cities": [
          "Jhalawar"
        ]
      },
      {
        "name": "Jhunjhunu",
        "cities": [
          "Jhunjhunu"
        ]
      },
      {
        "name": "Jodhpur",
        "cities": [
          "Bilara",
          "Jodhpur",
          "Osian",
          "Phalodi",
          "Piparcity"
        ]
      },
      {
        "name": "Karauli",
        "cities": [
          "Karauli"
        ]
      },
      {
        "name": "Kota",
        "cities": [
          "Digod",
          "Itawa",
          "Kota",
          "Ramganj Mandi",
          "Sangod"
        ]
      },
      {
        "name": "Nagaur",
        "cities": [
          "Nagaur"
        ]
      },
      {
        "name": "Pali",
        "cities": [
          "Pali"
        ]
      },
      {
        "name": "Pratapgarh",
        "cities": [
          "Pratapgarh"
        ]
      },
      {
        "name": "Rajsamand",
        "cities": [
          "Rajsamand"
        ]
      },
      {
        "name": "Sawai Madhopur",
        "cities": [
          "Sawai Madhopur"
        ]
      },
      {
        "name": "Sikar",
        "cities": [
          "Fatehpur",
          "Lachhmangarh",
          "Neem Ka Thana",
          "Sikar",
          "Sri Madhopur"
        ]
      },
      {
        "name": "Sirohi",
        "cities": [
          "Sirohi"
        ]
      },
      {
        "name": "Sri Ganganagar",
        "cities": [
          "Sri Ganganagar"
        ]
      },
      {
        "name": "Tonk",
        "cities": [
          "Tonk"
        ]
      },
      {
        "name": "Udaipur",
        "cities": [
          "Fatehnagar",
          "Kherwara",
          "Mavli",
          "Salumbar",
          "Udaipur",
          "Vallabhnagar"
        ]
      }
    ]
  },
  {
    "state": "Sikkim",
    "type": "State",
    "districts": [
      {
        "name": "East Sikkim",
        "cities": [
          "East Sikkim"
        ]
      },
      {
        "name": "Gangtok",
        "cities": [
          "Gangtok",
          "Pakyong",
          "Rangpo",
          "Rongli",
          "Singtam"
        ]
      },
      {
        "name": "Gyalshing",
        "cities": [
          "Dentam",
          "Gyalshing",
          "Pelling",
          "Yuksom"
        ]
      },
      {
        "name": "Mangan",
        "cities": [
          "Chungthang",
          "Lachen",
          "Lachung",
          "Mangan"
        ]
      },
      {
        "name": "Namchi",
        "cities": [
          "Jorethang",
          "Melli",
          "Namchi",
          "Ravangla"
        ]
      },
      {
        "name": "North Sikkim",
        "cities": [
          "North Sikkim"
        ]
      },
      {
        "name": "South Sikkim",
        "cities": [
          "South Sikkim"
        ]
      },
      {
        "name": "West Sikkim",
        "cities": [
          "West Sikkim"
        ]
      }
    ]
  },
  {
    "state": "Tamil Nadu",
    "type": "State",
    "districts": [
      {
        "name": "Ariyalur",
        "cities": [
          "Ariyalur",
          "Jayankondam",
          "Sendurai",
          "Udayarpalayam"
        ]
      },
      {
        "name": "Chengalpattu",
        "cities": [
          "Chengalpattu",
          "Tambaram",
          "Pallavaram",
          "Maraimalai Nagar"
        ]
      },
      {
        "name": "Chennai",
        "cities": [
          "Chennai",
          "Alandur",
          "Guindy",
          "Velachery",
          "Mylapore",
          "Tondiarpet"
        ]
      },
      {
        "name": "Coimbatore",
        "cities": [
          "Coimbatore",
          "Pollachi",
          "Mettupalayam",
          "Valparai",
          "Kinathukadavu"
        ]
      },
      {
        "name": "Cuddalore",
        "cities": [
          "Cuddalore",
          "Chidambaram",
          "Panruti",
          "Neyveli",
          "Virudhachalam"
        ]
      },
      {
        "name": "Dharmapuri",
        "cities": [
          "Dharmapuri",
          "Harur",
          "Palacode",
          "Pennagaram"
        ]
      },
      {
        "name": "Dindigul",
        "cities": [
          "Dindigul",
          "Palani",
          "Kodaikanal",
          "Oddanchatram",
          "Natham"
        ]
      },
      {
        "name": "Erode",
        "cities": [
          "Erode",
          "Bhavani",
          "Gobichettipalayam",
          "Perundurai",
          "Sathyamangalam"
        ]
      },
      {
        "name": "Kallakurichi",
        "cities": [
          "Kallakurichi",
          "Chinnasalem",
          "Sankarapuram",
          "Tirukkoyilur"
        ]
      },
      {
        "name": "Kancheepuram",
        "cities": [
          "Kancheepuram",
          "Sriperumbudur",
          "Uthiramerur",
          "Walajabad"
        ]
      },
      {
        "name": "Kanchipuram",
        "cities": [
          "Kanchipuram"
        ]
      },
      {
        "name": "Kanniyakumari",
        "cities": [
          "Nagercoil",
          "Padmanabhapuram",
          "Colachel",
          "Kuzhithurai",
          "Kanyakumari"
        ]
      },
      {
        "name": "Kanyakumari",
        "cities": [
          "Kanyakumari"
        ]
      },
      {
        "name": "Karur",
        "cities": [
          "Karur",
          "Aravakurichi",
          "Kulithalai",
          "Krishnarayapuram"
        ]
      },
      {
        "name": "Krishnagiri",
        "cities": [
          "Krishnagiri",
          "Hosur",
          "Pochampalli",
          "Uthangarai"
        ]
      },
      {
        "name": "Madurai",
        "cities": [
          "Madurai",
          "Melur",
          "Thirumangalam",
          "Usilampatti",
          "Vadipatti"
        ]
      },
      {
        "name": "Mayiladuthurai",
        "cities": [
          "Mayiladuthurai",
          "Sirkazhi",
          "Kuthalam",
          "Tharangambadi"
        ]
      },
      {
        "name": "Nagapattinam",
        "cities": [
          "Nagapattinam",
          "Velankanni",
          "Kilvelur",
          "Vedaranyam"
        ]
      },
      {
        "name": "Namakkal",
        "cities": [
          "Namakkal",
          "Rasipuram",
          "Tiruchengode",
          "Paramathi Velur"
        ]
      },
      {
        "name": "Nilgiris",
        "cities": [
          "Nilgiris"
        ]
      },
      {
        "name": "Perambalur",
        "cities": [
          "Perambalur",
          "Kunnam",
          "Veppanthattai",
          "Alathur"
        ]
      },
      {
        "name": "Pudukkottai",
        "cities": [
          "Pudukkottai"
        ]
      },
      {
        "name": "Pudukottai",
        "cities": [
          "Pudukottai",
          "Aranthangi",
          "Alangudi",
          "Illuppur",
          "Thirumayam"
        ]
      },
      {
        "name": "Ramanathapuram",
        "cities": [
          "Ramanathapuram",
          "Paramakudi",
          "Rameswaram",
          "Kilakarai",
          "Kamuthi"
        ]
      },
      {
        "name": "Ranipet",
        "cities": [
          "Ranipet",
          "Arakkonam",
          "Arcot",
          "Walajapet",
          "Sholinghur"
        ]
      },
      {
        "name": "Salem",
        "cities": [
          "Salem",
          "Attur",
          "Mettur",
          "Edappadi",
          "Omalur",
          "Sankari"
        ]
      },
      {
        "name": "Sivaganga",
        "cities": [
          "Sivaganga",
          "Karaikudi",
          "Devakottai",
          "Manamadurai",
          "Tiruppattur"
        ]
      },
      {
        "name": "Tenkasi",
        "cities": [
          "Tenkasi",
          "Kadayanallur",
          "Sankarankovil",
          "Shenkottai"
        ]
      },
      {
        "name": "Thanjavur",
        "cities": [
          "Thanjavur",
          "Kumbakonam",
          "Pattukkottai",
          "Orathanadu"
        ]
      },
      {
        "name": "The Nilgiris",
        "cities": [
          "Udhagamandalam",
          "Coonoor",
          "Kotagiri",
          "Gudalur"
        ]
      },
      {
        "name": "Theni",
        "cities": [
          "Theni",
          "Bodinayakkanur",
          "Cumbum",
          "Periyakulam",
          "Andipatti"
        ]
      },
      {
        "name": "Thoothukudi",
        "cities": [
          "Thoothukudi",
          "Kovilpatti",
          "Tiruchendur",
          "Vilathikulam"
        ]
      },
      {
        "name": "Thoothukudi (Tuticorin)",
        "cities": [
          "Thoothukudi (Tuticorin)"
        ]
      },
      {
        "name": "Tiruchirappalli",
        "cities": [
          "Tiruchirappalli",
          "Srirangam",
          "Manapparai",
          "Lalgudi",
          "Thuraiyur"
        ]
      },
      {
        "name": "Tirunelveli",
        "cities": [
          "Tirunelveli",
          "Ambasamudram",
          "Palayamkottai",
          "Nanguneri",
          "Radhapuram"
        ]
      },
      {
        "name": "Tirupathur",
        "cities": [
          "Tirupathur",
          "Vaniyambadi",
          "Ambur",
          "Natrampalli"
        ]
      },
      {
        "name": "Tiruppur",
        "cities": [
          "Tiruppur",
          "Dharapuram",
          "Kangeyam",
          "Palladam",
          "Udumalaipettai"
        ]
      },
      {
        "name": "Tiruvallur",
        "cities": [
          "Tiruvallur",
          "Avadi",
          "Poonamallee",
          "Ponneri",
          "Tiruttani"
        ]
      },
      {
        "name": "Tiruvannamalai",
        "cities": [
          "Tiruvannamalai",
          "Arani",
          "Cheyyar",
          "Polur",
          "Vandavasi"
        ]
      },
      {
        "name": "Tiruvarur",
        "cities": [
          "Tiruvarur",
          "Mannargudi",
          "Thiruthuraipoondi",
          "Nannilam"
        ]
      },
      {
        "name": "Vellore",
        "cities": [
          "Vellore",
          "Gudiyatham",
          "Katpadi",
          "Pernambut",
          "Anaicut"
        ]
      },
      {
        "name": "Viluppuram",
        "cities": [
          "Viluppuram",
          "Tindivanam",
          "Gingee",
          "Vanur",
          "Vikravandi"
        ]
      },
      {
        "name": "Virudhunagar",
        "cities": [
          "Virudhunagar",
          "Rajapalayam",
          "Sivakasi",
          "Aruppukkottai",
          "Srivilliputhur"
        ]
      }
    ]
  },
  {
    "state": "Telangana",
    "type": "State",
    "districts": [
      { "name": "Bhadradri Kothagudem", "cities": ["Bhadradri Kothagudem", "Kothagudem", "Bhadrachalam", "Manuguru", "Palwancha", "Yellandu", "Aswaraopeta"] },
      { "name": "Hanamkonda", "cities": ["Hanamkonda", "Kazipet", "Subedari", "Hasanparthy", "Parkal", "Bheemadevarpalle"] },
      {
        "name": "Hyderabad",
        "cities": [
          "A.S. Rao Nagar", "Abids", "Adarsh Nagar", "Adibatla", "Allwyn Colony", "Alwal", "Ameenpur", "Ameerpet", "Ashok Nagar", "Asif Nagar", "Attapur",
          "Bachupally", "Badangpet", "Bahadurpura", "Balamrai", "Balanagar", "Bandlaguda Jagir", "Banjara Hills", "Barkas", "Basheerbagh", "Beeramguda", "Begumpet", "Bharat Nagar", "BN Reddy Nagar", "Boduppal", "Bollaram", "Bolarum", "Bongloor", "Bowenpally",
          "Chaitanyapuri", "Champapet", "Chandanagar", "Chandrayangutta", "Chandulal Baradari", "Charminar", "Cherlapally", "Chevella", "Chikkadpally", "Chintal", "Clock Tower",
          "Dabeerpura", "Dilsukhnagar", "Domalguda", "Dundigal",
          "East Marredpally", "ECIL", "Edulabad", "Erragadda",
          "Falaknuma", "Fateh Nagar", "Film Nagar", "Financial District",
          "Gachibowli", "Gaddiannaram", "Gajularamaram", "Gandipet", "Ghatkesar", "Golconda", "Gopanpally", "Gudimalkapur", "Gunfoundry",
          "Habsiguda", "Hafeezpet", "Hastinapuram", "Hayathnagar", "Himayatnagar", "HITEC City", "Humayun Nagar", "Hyderabad", "Hydernagar", "Hydershakote", "Hussaini Alam",
          "Ibrahimpatnam", "IS Sadan", "Isnapur",
          "Jahanuma", "Jalpally", "Jeedimetla", "JNTU", "Jubilee Hills",
          "Kanchanbagh", "Kandukur", "Kapra", "Karkhana", "Karwan", "Khairatabad", "King Koti", "Kismatpur", "Kokapet", "Kollur", "Kompally", "Kondapur", "Kothaguda", "Kothapet", "Koti", "KPHB Colony", "Kukatpally", "Kushaiguda",
          "Lad Bazaar", "Lakdikapul", "Lal Darwaza", "Lalapet", "Langar Houz", "LB Nagar",
          "Madhapur", "Maheshwaram", "Malakpet", "Malkajgiri", "Mallapur", "Manchirevula", "Manikonda", "Mansoorabad", "Marredpally", "Medchal", "Medipally", "Meerpet", "Mehdipatnam", "Mettuguda", "Miyapur", "Moghalpura", "Moinabad", "Mokila", "Monda Market", "Moosapet", "Moula Ali", "Murad Nagar", "Musheerabad",
          "Nacharam", "Nagaram", "Nagole", "Nagole X Roads", "Nallagandla", "Nampally", "Nanakramguda", "Narayanguda", "Narsingi", "NCL Colony", "Neknampur", "Neredmet", "Nizampet",
          "Old Alwal", "Osman Sagar",
          "Paradise", "Patancheru", "Pathergatti", "Patny", "Peerzadiguda", "Picket", "Pocharam", "Pragathi Nagar", "Puppalaguda", "Purani Haveli",
          "Quthbullapur",
          "Raidurg", "Rajendra Nagar", "Ramanthapur", "Red Hills", "Rein Bazar", "Riyasat Nagar", "RTC X Roads",
          "Saidabad", "Saifabad", "Sainikpuri", "Sanath Nagar", "Santoshnagar", "Saroornagar", "Secunderabad", "Serilingampally", "Shah Ali Banda", "Shaikpet", "Shalibanda", "Shamirpet", "Shamshabad", "Shankarpally", "Sikh Village", "Sitaphalmandi", "SR Nagar", "Suchitra", "Sultan Bazaar", "Sun City", "Suraram",
          "Talab Katta", "Tank Bund", "Tarnaka", "Tellapur", "Tirumalagiri", "Tolichowki", "Trimulgherry", "Tukkuguda", "Turkayamjal",
          "Uppal", "Uppuguda",
          "Vanasthalipuram", "Velimela",
          "West Marredpally",
          "Yakutpura", "Yapral"
        ]
      },
      { "name": "Jagtial", "cities": ["Jagtial", "Korutla", "Metpally", "Dharmapuri", "Raikal", "Mallapur"] },
      { "name": "Jangaon", "cities": ["Jangaon", "Station Ghanpur", "Palakurthi", "Raghunathpalle", "Devaruppula"] },
      { "name": "Jayashankar Bhoopalpally", "cities": ["Jayashankar Bhoopalpally", "Bhupalpally", "Kataram", "Mahadevpur"] },
      { "name": "Jayashankar Bhupalpally", "cities": ["Jayashankar Bhupalpally", "Bhupalpally", "Mahadevpur", "Kataram", "Chityal"] },
      { "name": "Jogulamba Gadwal", "cities": ["Jogulamba Gadwal", "Gadwal", "Alampur", "Ieeja", "Waddepally", "Undavelli"] },
      { "name": "Kamareddy", "cities": ["Kamareddy", "Banswada", "Yellareddy", "Bichkunda", "Domakonda", "Madnoor"] },
      { "name": "Karimnagar", "cities": ["Karimnagar", "Huzurabad", "Jammikunta", "Manakondur", "Choppadandi", "Vemulawada Road"] },
      { "name": "Khammam", "cities": ["Khammam", "Sathupalli", "Madhira", "Wyra", "Kallur", "Kusumanchi", "Bonakal"] },
      { "name": "Komaram Bheem Asifabad", "cities": ["Komaram Bheem Asifabad", "Asifabad", "Kagaznagar", "Sirpur", "Rebbena"] },
      { "name": "Mahabubabad", "cities": ["Mahabubabad", "Thorrur", "Maripeda", "Dornakal", "Kesamudram", "Bayyaram"] },
      { "name": "Mahabubnagar", "cities": ["Mahabubnagar", "Jadcherla", "Bhootpur", "Devarkadra", "Makthal", "Balanagar"] },
      { "name": "Mancherial", "cities": ["Mancherial", "Bellampalli", "Mandamarri", "Chennur", "Luxettipet", "Kyathanpalli", "Naspur"] },
      { "name": "Medak", "cities": ["Medak", "Narsapur", "Ramayampet", "Toopran", "Chegunta", "Papannapet"] },
      { "name": "Medchal", "cities": ["Medchal", "Kompally", "Suchitra", "Gundlapochampally", "Keesara", "Ghatkesar"] },
      { "name": "Medchal–Malkajgiri", "cities": ["Medchal–Malkajgiri", "Malkajgiri", "Uppal", "Boduppal", "Peerzadiguda", "Kompally", "Sainikpuri", "ECIL", "Kapra", "Alwal", "Bachupally", "Nizampet", "Dundigal", "Shamirpet", "Ghatkesar", "Keesara"] },
      { "name": "Mulugu", "cities": ["Mulugu", "Eturunagaram", "Venkatapur", "Govindaraopet", "Tadvai", "Medaram"] },
      { "name": "Nagarkurnool", "cities": ["Nagarkurnool", "Kalwakurthy", "Achampet", "Kollapur", "Bijinapally", "Tadoor"] },
      { "name": "Nalgonda", "cities": ["Nalgonda", "Miryalaguda", "Devarakonda", "Nakrekal", "Nagarjuna Sagar", "Halya", "Chityal"] },
      { "name": "Narayanpet", "cities": ["Narayanpet", "Makthal", "Kosgi", "Maddur", "Utkoor"] },
      { "name": "Nirmal", "cities": ["Nirmal", "Bhainsa", "Khanapur", "Mudhole", "Narsapur G", "Kaddam"] },
      { "name": "Nizamabad", "cities": ["Nizamabad", "Armoor", "Bodhan", "Balkonda", "Bheemgal", "Dichpally", "Nandipet"] },
      { "name": "Peddapalli", "cities": ["Peddapalli", "Ramagundam", "Godavarikhani", "Manthani", "Sulthanabad", "Dharmaram"] },
      { "name": "Rajanna Sircilla", "cities": ["Rajanna Sircilla", "Sircilla", "Vemulawada", "Boinpalli", "Ellanthakunta"] },
      { "name": "Rangareddy", "cities": ["Rangareddy", "LB Nagar", "Shamshabad", "Shadnagar", "Rajendra Nagar", "Ibrahimpatnam", "Maheshwaram", "Chevella", "Shankarpally", "Moinabad", "Tukkuguda", "Adibatla", "Manikonda", "Narsingi", "Kokapet", "Tellapur", "Serilingampally"] },
      { "name": "Sangareddy", "cities": ["Sangareddy", "Patancheru", "Zahirabad", "Narayankhed", "Sadasivpet", "Ameenpur", "Isnapur", "Beeramguda", "Jogipet", "Bollaram"] },
      { "name": "Siddipet", "cities": ["Siddipet", "Gajwel", "Husnabad", "Dubbak", "Cherial", "Pragnapur"] },
      { "name": "Suryapet", "cities": ["Suryapet", "Kodad", "Huzurnagar", "Tirumalagiri", "Neredcherla", "Mothkur"] },
      { "name": "Vikarabad", "cities": ["Vikarabad", "Tandur", "Parigi", "Kodangal", "Marpalle", "Nawabpet"] },
      { "name": "Wanaparthy", "cities": ["Wanaparthy", "Pebbair", "Kothakota", "Atmakur", "Gopalpet"] },
      { "name": "Warangal", "cities": ["Warangal", "Narsampet", "Wardhannapet", "Geesugonda", "Sangem", "Rayaparthy"] },
      { "name": "Warangal (Rural)", "cities": ["Warangal (Rural)", "Narsampet", "Parkal", "Wardhannapet", "Atmakur"] },
      { "name": "Warangal (Urban)", "cities": ["Warangal (Urban)", "Hanamkonda", "Kazipet", "Warangal", "Hasanparthy"] },
      { "name": "Yadadri Bhuvanagiri", "cities": ["Yadadri Bhuvanagiri", "Bhongir", "Yadagirigutta", "Choutuppal", "Alair", "Mothkur", "Bibinagar", "Ramannapet"] }
    ]
  },
  {
    "state": "Tripura",
    "type": "State",
    "districts": [
      {
        "name": "Dhalai",
        "cities": [
          "Dhalai"
        ]
      },
      {
        "name": "Gomati",
        "cities": [
          "Amarpur",
          "Karbook",
          "Udaipur"
        ]
      },
      {
        "name": "Khowai",
        "cities": [
          "Khowai"
        ]
      },
      {
        "name": "North Tripura",
        "cities": [
          "Dharmanagar",
          "Kanchanpur",
          "Panisagar"
        ]
      },
      {
        "name": "Sepahijala",
        "cities": [
          "Sepahijala"
        ]
      },
      {
        "name": "South Tripura",
        "cities": [
          "South Tripura"
        ]
      },
      {
        "name": "Unakoti",
        "cities": [
          "Kailashahar",
          "Kumarghat"
        ]
      },
      {
        "name": "West Tripura",
        "cities": [
          "Agartala",
          "Jirania",
          "Mohanpur",
          "Ranirbazar"
        ]
      }
    ]
  },
  {
    "state": "Uttar Pradesh",
    "type": "State",
    "districts": [
      {
        "name": "Aligarh",
        "cities": [
          "Aligarh",
          "Atrauli",
          "Gabhana",
          "Iglas",
          "Khair"
        ]
      },
      {
        "name": "Allahabad",
        "cities": [
          "Allahabad"
        ]
      },
      {
        "name": "Ambedkar Nagar",
        "cities": [
          "Ambedkar Nagar"
        ]
      },
      {
        "name": "Amethi (Chatrapati Sahuji Mahraj Nagar)",
        "cities": [
          "Amethi (Chatrapati Sahuji Mahraj Nagar)"
        ]
      },
      {
        "name": "Amroha (J.P. Nagar)",
        "cities": [
          "Amroha (J.P. Nagar)"
        ]
      },
      {
        "name": "Auraiya",
        "cities": [
          "Auraiya"
        ]
      },
      {
        "name": "Ayodhya",
        "cities": [
          "Ayodhya",
          "Bikapur",
          "Faizabad",
          "Rudauli",
          "Sohawal"
        ]
      },
      {
        "name": "Azamgarh",
        "cities": [
          "Azamgarh"
        ]
      },
      {
        "name": "Baghpat",
        "cities": [
          "Baghpat"
        ]
      },
      {
        "name": "Bahraich",
        "cities": [
          "Bahraich"
        ]
      },
      {
        "name": "Ballia",
        "cities": [
          "Ballia"
        ]
      },
      {
        "name": "Balrampur",
        "cities": [
          "Balrampur"
        ]
      },
      {
        "name": "Banda",
        "cities": [
          "Banda"
        ]
      },
      {
        "name": "Barabanki",
        "cities": [
          "Barabanki"
        ]
      },
      {
        "name": "Bareilly",
        "cities": [
          "Aonla",
          "Baheri",
          "Bareilly",
          "Faridpur",
          "Nawabganj"
        ]
      },
      {
        "name": "Basti",
        "cities": [
          "Basti"
        ]
      },
      {
        "name": "Bhadohi",
        "cities": [
          "Bhadohi"
        ]
      },
      {
        "name": "Bijnor",
        "cities": [
          "Bijnor"
        ]
      },
      {
        "name": "Budaun",
        "cities": [
          "Budaun"
        ]
      },
      {
        "name": "Bulandshahr",
        "cities": [
          "Bulandshahr"
        ]
      },
      {
        "name": "Chandauli",
        "cities": [
          "Chandauli"
        ]
      },
      {
        "name": "Chitrakoot",
        "cities": [
          "Chitrakoot"
        ]
      },
      {
        "name": "Deoria",
        "cities": [
          "Deoria"
        ]
      },
      {
        "name": "Etah",
        "cities": [
          "Etah"
        ]
      },
      {
        "name": "Etawah",
        "cities": [
          "Etawah"
        ]
      },
      {
        "name": "Faizabad",
        "cities": [
          "Faizabad"
        ]
      },
      {
        "name": "Farrukhabad",
        "cities": [
          "Farrukhabad"
        ]
      },
      {
        "name": "Fatehpur",
        "cities": [
          "Fatehpur"
        ]
      },
      {
        "name": "Firozabad",
        "cities": [
          "Firozabad"
        ]
      },
      {
        "name": "Gautam Buddha Nagar",
        "cities": [
          "Dadri",
          "Greater Noida",
          "Jewar",
          "Noida",
          "Noida Extension"
        ]
      },
      {
        "name": "Ghaziabad",
        "cities": [
          "Ghaziabad",
          "Indirapuram",
          "Loni",
          "Modinagar",
          "Muradnagar",
          "Vaishali"
        ]
      },
      {
        "name": "Ghazipur",
        "cities": [
          "Ghazipur"
        ]
      },
      {
        "name": "Gonda",
        "cities": [
          "Gonda"
        ]
      },
      {
        "name": "Gorakhpur",
        "cities": [
          "Bansgaon",
          "Campierganj",
          "Chauri Chaura",
          "Gorakhpur",
          "Sahjanwa"
        ]
      },
      {
        "name": "Hamirpur",
        "cities": [
          "Hamirpur"
        ]
      },
      {
        "name": "Hapur (Panchsheel Nagar)",
        "cities": [
          "Hapur (Panchsheel Nagar)"
        ]
      },
      {
        "name": "Hardoi",
        "cities": [
          "Hardoi"
        ]
      },
      {
        "name": "Hathras",
        "cities": [
          "Hathras"
        ]
      },
      {
        "name": "Jalaun",
        "cities": [
          "Jalaun"
        ]
      },
      {
        "name": "Jaunpur",
        "cities": [
          "Jaunpur"
        ]
      },
      {
        "name": "Jhansi",
        "cities": [
          "Babina",
          "Garautha",
          "Jhansi",
          "Mauranipur",
          "Moth"
        ]
      },
      {
        "name": "Kannauj",
        "cities": [
          "Kannauj"
        ]
      },
      {
        "name": "Kanpur Dehat",
        "cities": [
          "Kanpur Dehat"
        ]
      },
      {
        "name": "Kanpur Nagar",
        "cities": [
          "Bilhaur",
          "Civil Lines",
          "Ghatampur",
          "Govind Nagar",
          "Kalyanpur",
          "Kanpur"
        ]
      },
      {
        "name": "Kanshiram Nagar (Kasganj)",
        "cities": [
          "Kanshiram Nagar (Kasganj)"
        ]
      },
      {
        "name": "Kaushambi",
        "cities": [
          "Kaushambi"
        ]
      },
      {
        "name": "Kushinagar (Padrauna)",
        "cities": [
          "Kushinagar (Padrauna)"
        ]
      },
      {
        "name": "Lakhimpur - Kheri",
        "cities": [
          "Lakhimpur - Kheri"
        ]
      },
      {
        "name": "Lalitpur",
        "cities": [
          "Lalitpur"
        ]
      },
      {
        "name": "Lucknow",
        "cities": [
          "Alambagh",
          "Bakshi Ka Talab",
          "Gomti Nagar",
          "Hazratganj",
          "Indira Nagar",
          "Lucknow",
          "Malihabad"
        ]
      },
      {
        "name": "Maharajganj",
        "cities": [
          "Maharajganj"
        ]
      },
      {
        "name": "Mahoba",
        "cities": [
          "Mahoba"
        ]
      },
      {
        "name": "Mainpuri",
        "cities": [
          "Mainpuri"
        ]
      },
      {
        "name": "Mathura",
        "cities": [
          "Baldeo",
          "Barsana",
          "Chhata",
          "Goverdhan",
          "Mathura",
          "Vrindavan"
        ]
      },
      {
        "name": "Mau",
        "cities": [
          "Mau"
        ]
      },
      {
        "name": "Meerut",
        "cities": [
          "Daurala",
          "Hastinapur",
          "Mawana",
          "Meerut",
          "Sardhana"
        ]
      },
      {
        "name": "Mirzapur",
        "cities": [
          "Mirzapur"
        ]
      },
      {
        "name": "Moradabad",
        "cities": [
          "Bilari",
          "Kanth",
          "Kundarki",
          "Moradabad",
          "Thakurdwara"
        ]
      },
      {
        "name": "Muzaffarnagar",
        "cities": [
          "Muzaffarnagar"
        ]
      },
      {
        "name": "Pilibhit",
        "cities": [
          "Pilibhit"
        ]
      },
      {
        "name": "Pratapgarh",
        "cities": [
          "Pratapgarh"
        ]
      },
      {
        "name": "Prayagraj",
        "cities": [
          "Handia",
          "Koraon",
          "Meja",
          "Phulpur",
          "Prayagraj",
          "Soraon"
        ]
      },
      {
        "name": "RaeBareli",
        "cities": [
          "RaeBareli"
        ]
      },
      {
        "name": "Rampur",
        "cities": [
          "Rampur"
        ]
      },
      {
        "name": "Saharanpur",
        "cities": [
          "Saharanpur"
        ]
      },
      {
        "name": "Sambhal (Bhim Nagar)",
        "cities": [
          "Sambhal (Bhim Nagar)"
        ]
      },
      {
        "name": "Sant Kabir Nagar",
        "cities": [
          "Sant Kabir Nagar"
        ]
      },
      {
        "name": "Shahjahanpur",
        "cities": [
          "Shahjahanpur"
        ]
      },
      {
        "name": "Shamali (Prabuddh Nagar)",
        "cities": [
          "Shamali (Prabuddh Nagar)"
        ]
      },
      {
        "name": "Shravasti",
        "cities": [
          "Shravasti"
        ]
      },
      {
        "name": "Siddharth Nagar",
        "cities": [
          "Siddharth Nagar"
        ]
      },
      {
        "name": "Sitapur",
        "cities": [
          "Sitapur"
        ]
      },
      {
        "name": "Sonbhadra",
        "cities": [
          "Sonbhadra"
        ]
      },
      {
        "name": "Sultanpur",
        "cities": [
          "Sultanpur"
        ]
      },
      {
        "name": "Unnao",
        "cities": [
          "Unnao"
        ]
      },
      {
        "name": "Varanasi",
        "cities": [
          "Kashi",
          "Pindra",
          "Ramnagar",
          "Sarnath",
          "Shivpur",
          "Varanasi"
        ]
      }
    ]
  },
  {
    "state": "Uttarakhand",
    "type": "State",
    "districts": [
      {
        "name": "Almora",
        "cities": [
          "Almora",
          "Dwarahat",
          "Ranikhet",
          "Someshwar"
        ]
      },
      {
        "name": "Bageshwar",
        "cities": [
          "Bageshwar"
        ]
      },
      {
        "name": "Chamoli",
        "cities": [
          "Chamoli"
        ]
      },
      {
        "name": "Champawat",
        "cities": [
          "Champawat"
        ]
      },
      {
        "name": "Dehradun",
        "cities": [
          "Chakrata",
          "Dehradun",
          "Doiwala",
          "Mussoorie",
          "Rishikesh",
          "Vikasnagar"
        ]
      },
      {
        "name": "Haridwar",
        "cities": [
          "Bhagwanpur",
          "Haridwar",
          "Laksar",
          "Roorkee"
        ]
      },
      {
        "name": "Nainital",
        "cities": [
          "Bhimtal",
          "Haldwani",
          "Kaladhungi",
          "Mukteshwar",
          "Nainital",
          "Ramnagar"
        ]
      },
      {
        "name": "Pauri Garhwal",
        "cities": [
          "Kotdwar",
          "Lansdowne",
          "Pauri",
          "Srinagar"
        ]
      },
      {
        "name": "Pithoragarh",
        "cities": [
          "Pithoragarh"
        ]
      },
      {
        "name": "Rudraprayag",
        "cities": [
          "Rudraprayag"
        ]
      },
      {
        "name": "Tehri Garhwal",
        "cities": [
          "Tehri Garhwal"
        ]
      },
      {
        "name": "Udham Singh Nagar",
        "cities": [
          "Bazpur",
          "Jaspur",
          "Kashipur",
          "Khatima",
          "Kichha",
          "Rudrapur",
          "Sitarganj"
        ]
      },
      {
        "name": "Uttarkashi",
        "cities": [
          "Uttarkashi"
        ]
      }
    ]
  },
  {
    "state": "West Bengal",
    "type": "State",
    "districts": [
      {
        "name": "Alipurduar",
        "cities": [
          "Alipurduar"
        ]
      },
      {
        "name": "Bankura",
        "cities": [
          "Bankura"
        ]
      },
      {
        "name": "Birbhum",
        "cities": [
          "Birbhum"
        ]
      },
      {
        "name": "Burdwan (Bardhaman)",
        "cities": [
          "Burdwan (Bardhaman)"
        ]
      },
      {
        "name": "Cooch Behar",
        "cities": [
          "Cooch Behar"
        ]
      },
      {
        "name": "Dakshin Dinajpur (South Dinajpur)",
        "cities": [
          "Dakshin Dinajpur (South Dinajpur)"
        ]
      },
      {
        "name": "Darjeeling",
        "cities": [
          "Darjeeling",
          "Kurseong",
          "Mirik",
          "Naxalbari",
          "Siliguri"
        ]
      },
      {
        "name": "Hooghly",
        "cities": [
          "Hooghly"
        ]
      },
      {
        "name": "Howrah",
        "cities": [
          "Amta",
          "Bally",
          "Domjur",
          "Howrah",
          "Sankrail",
          "Uluberia"
        ]
      },
      {
        "name": "Jalpaiguri",
        "cities": [
          "Jalpaiguri"
        ]
      },
      {
        "name": "Kalimpong",
        "cities": [
          "Kalimpong"
        ]
      },
      {
        "name": "Kolkata",
        "cities": [
          "Alipore",
          "Ballygunge",
          "Behala",
          "Dum Dum",
          "Kolkata",
          "New Town",
          "Park Street",
          "Salt Lake City"
        ]
      },
      {
        "name": "Malda",
        "cities": [
          "Chanchal",
          "English Bazar",
          "Gazole",
          "Malda",
          "Old Malda"
        ]
      },
      {
        "name": "Murshidabad",
        "cities": [
          "Baharampur",
          "Domkal",
          "Jangipur",
          "Kandi",
          "Lalgola",
          "Murshidabad"
        ]
      },
      {
        "name": "Nadia",
        "cities": [
          "Nadia"
        ]
      },
      {
        "name": "North 24 Parganas",
        "cities": [
          "Barasat",
          "Barrackpore",
          "Basirhat",
          "Bhatpara",
          "Bidhannagar",
          "Habra",
          "Kanchrapara",
          "Naihati"
        ]
      },
      {
        "name": "Paschim Bardhaman",
        "cities": [
          "Asansol",
          "Durgapur",
          "Jamuria",
          "Kulti",
          "Ondal",
          "Raniganj"
        ]
      },
      {
        "name": "Paschim Medinipur",
        "cities": [
          "Chandrakona",
          "Garhbeta",
          "Ghatal",
          "Kharagpur",
          "Midnapore"
        ]
      },
      {
        "name": "Paschim Medinipur (West Medinipur)",
        "cities": [
          "Paschim Medinipur (West Medinipur)"
        ]
      },
      {
        "name": "Purba Medinipur (East Medinipur)",
        "cities": [
          "Purba Medinipur (East Medinipur)"
        ]
      },
      {
        "name": "Purulia",
        "cities": [
          "Purulia"
        ]
      },
      {
        "name": "South 24 Parganas",
        "cities": [
          "Alipore",
          "Baruipur",
          "Budge Budge",
          "Canning",
          "Diamond Harbour",
          "Sonarpur"
        ]
      },
      {
        "name": "Uttar Dinajpur (North Dinajpur)",
        "cities": [
          "Uttar Dinajpur (North Dinajpur)"
        ]
      }
    ]
  }
];

export const INDIA_LOCATIONS: StateLocation[] = [...RAW_INDIA_LOCATIONS]
  .map((st) => ({
    ...st,
    districts: [...st.districts]
      .map((dist) => ({
        ...dist,
        cities: dist.cities ? [...dist.cities].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })) : []
      }))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
  }))
  .sort((a, b) => a.state.localeCompare(b.state, undefined, { sensitivity: 'base' }));
