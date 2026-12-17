// GENERADO por scripts/convertir-guion.mjs. No editar. Fuente: docs/caso-01/
export default {
  "id": "caso-01",
  "fuentes": {
    "01": "1266bf8b4768b635c474fafd2b42c7757439c6eb00e20f90d33228f7aaa5d348",
    "02": "b7ec6c929ccc8fa9b34f1b9a904b4dcd6643e37d71e52d18aa1119028685881b",
    "03": "7c626f3767ec5e2dfbdc398681a4319d0880bf1a781dadc3ce62352adc25070c"
  },
  "capitulos": [
    {
      "n": 1,
      "etiqueta": "Capítulo I",
      "titulo": "La biblioteca",
      "lugar": "Villa Cipreses, miércoles 17 de septiembre, una de la madrugada",
      "apertura": [
        "La lluvia llevaba cinco horas sobre la cordillera cuando el automóvil de la policía de Manizales se detuvo frente a Villa Cipreses. El inspector Héctor Mondragón bajó con el gabán abotonado hasta el cuello. Detrás venía el doctor Marulanda, médico forense, que no había dicho palabra en todo el camino.",
        "En la biblioteca, don Augusto Villanueva Leal yacía boca abajo sobre la alfombra, a dos pasos de la puerta que daba a la galería. La puerta estaba abierta y el aire de la montaña había enfriado el cuarto hasta empañar el vidrio del reloj.",
        "En el vestíbulo esperaban cinco personas. La sobrina del muerto, su socio, su abogado, una pianista y la médica que lo atendía desde hacía veinte años. El mayordomo, don Clodomiro Pérez, permanecía aparte, de pie.",
        "«Don Augusto subía a las diez», dijo Clodomiro desde el umbral. «Todas las noches, desde que yo sirvo en esta casa.»",
        "Mondragón miró el reloj, luego el cuerpo, y abrió su libreta por una página en blanco."
      ],
      "requisitos": [],
      "cierre": [
        "Antes de salir, la doctora Montoya pide ver las manos del muerto. Marulanda se lo permite desde la puerta.",
        "«Debí verlo», dice ella, muy bajo. «Esas franjas. Arsénico.»",
        "Nadie contesta. Mondragón anota la palabra y quién la dijo."
      ],
      "abreAcusacion": false
    },
    {
      "n": 2,
      "etiqueta": "Capítulo II",
      "titulo": "Las versiones",
      "lugar": "Sala de estar, dos de la madrugada",
      "apertura": [
        "Mondragón pidió café, se sentó de espaldas a la chimenea y avisó que hablaría con cada uno por separado. «Díganme lo que hicieron», añadió. «Lo que pensaron me lo cuentan después, si sobra tiempo.»"
      ],
      "requisitos": [
        "ESC-01",
        "ESC-02",
        "ESC-03",
        "ESC-04",
        "ESC-05",
        "ESC-06",
        "ESC-07"
      ],
      "cierre": null,
      "abreAcusacion": false
    },
    {
      "n": 3,
      "etiqueta": "Capítulo III",
      "titulo": "Registros y pruebas",
      "lugar": "Tres y media de la madrugada",
      "apertura": [
        "Mondragón subió a lavarse la cara. Cuando bajó traía la libreta abierta por una página con dos columnas. En una había puesto lo que cada cual decía. En la otra, las horas. «Hasta aquí me han contado una velada», les dijo. «Ahora vamos a ver la casa.»"
      ],
      "requisitos": [
        "P08",
        "P09",
        "P10",
        "P18",
        "P19"
      ],
      "cierre": null,
      "abreAcusacion": false
    },
    {
      "n": 4,
      "etiqueta": "Capítulo IV",
      "titulo": "La reconstrucción",
      "lugar": "Biblioteca, seis de la mañana",
      "apertura": [
        "Amanecía sin sol. Habían retirado el cuerpo y cerrado la puerta de la galería, pero la alfombra seguía oscura donde había entrado la lluvia. Mondragón pidió que se sentaran como quisieran. Esperó a que eligieran y anotó quién se puso lejos de quién.",
        "«Voy a contar lo que pasó», dijo. «Si en algún punto me equivoco, el propio relato se va a atascar. Los relatos falsos siempre se atascan.»"
      ],
      "requisitos": [
        "P01",
        "P05",
        "P07",
        "P08",
        "P10",
        "P14",
        "P16",
        "P17",
        "P18",
        "P20",
        "MAR-02"
      ],
      "cierre": null,
      "abreAcusacion": true
    }
  ],
  "grupos": [
    {
      "id": "escena",
      "titulo": "Examen de la escena",
      "tipo": "lugar",
      "confianzaInicial": null,
      "rehuso": null,
      "fallo": null
    },
    {
      "id": "clodomiro",
      "titulo": "Clodomiro Pérez",
      "tipo": "personaje",
      "confianzaInicial": "abierto",
      "rehuso": "«Con el respeto debido, señor inspector, eso ya se lo dije.»",
      "fallo": null
    },
    {
      "id": "beatriz",
      "titulo": "Beatriz Villanueva",
      "tipo": "personaje",
      "confianzaInicial": "cauto",
      "rehuso": "«Pregúntele a quien le crea, inspector.»",
      "fallo": {
        "bloques": [
          {
            "tipo": "dialogo",
            "quien": "Beatriz",
            "texto": "«Eso no dice nada de mí. Traiga algo que sí.»"
          }
        ],
        "conf": -1
      }
    },
    {
      "id": "lorenzo",
      "titulo": "Lorenzo Gaviria",
      "tipo": "personaje",
      "confianzaInicial": "cauto",
      "rehuso": "«Hable con mi abogado. Que no sea Salcedo.»",
      "fallo": {
        "bloques": [
          {
            "tipo": "dialogo",
            "quien": "Lorenzo",
            "texto": "«¿Y eso qué tiene que ver conmigo? Sírvase otro café y piénselo.»"
          }
        ],
        "conf": -1
      }
    },
    {
      "id": "isabel",
      "titulo": "Isabel Montoya",
      "tipo": "personaje",
      "confianzaInicial": "abierto",
      "rehuso": "«He contestado con paciencia. Se me está acabando.»",
      "fallo": {
        "bloques": [
          {
            "tipo": "dialogo",
            "quien": "Isabel",
            "texto": "«Con gusto le ayudo, pero no veo qué relación tiene.»"
          }
        ],
        "conf": -1
      }
    },
    {
      "id": "rodrigo",
      "titulo": "Rodrigo Salcedo",
      "tipo": "personaje",
      "confianzaInicial": "cauto",
      "rehuso": "«El secreto profesional es una cosa muy ancha.»",
      "fallo": {
        "bloques": [
          {
            "tipo": "dialogo",
            "quien": "Rodrigo",
            "texto": "«Objeción, si me permite el chiste. Eso no prueba lo que usted insinúa.»"
          }
        ],
        "conf": -1
      }
    },
    {
      "id": "carmen",
      "titulo": "Carmen Vélez",
      "tipo": "personaje",
      "confianzaInicial": "abierto",
      "rehuso": "«Tengo las manos heladas. Déjeme un momento.»",
      "fallo": {
        "bloques": [
          {
            "tipo": "dialogo",
            "quien": "Carmen",
            "texto": "«No entiendo qué quiere que le diga con eso.»"
          }
        ],
        "conf": -1
      }
    },
    {
      "id": "registros",
      "titulo": "Registros",
      "tipo": "lugar",
      "confianzaInicial": null,
      "rehuso": null,
      "fallo": null
    },
    {
      "id": "marulanda",
      "titulo": "El médico forense",
      "tipo": "testigo",
      "confianzaInicial": null,
      "rehuso": null,
      "fallo": null
    }
  ],
  "temas": [
    {
      "id": "ESC-01",
      "titulo": "Las manos",
      "grupo": "escena",
      "tipo": "tema",
      "cap": 1,
      "pide": [],
      "da": [
        "P01"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "narracion",
          "texto": "Marulanda acerca la lámpara a los dedos. En cada uña, a unos milímetros de la base, cruza una franja blanca, pareja, como trazada con regla."
        },
        {
          "tipo": "dialogo",
          "quien": "Marulanda",
          "texto": "«Algo le entró en el cuerpo y marcó la uña mientras crecía. Por la distancia, empezó hace cinco o seis semanas. No me pida el nombre antes de ver un laboratorio.»"
        }
      ]
    },
    {
      "id": "ESC-02",
      "titulo": "El escritorio",
      "grupo": "escena",
      "tipo": "tema",
      "cap": 1,
      "pide": [],
      "da": [
        "P02"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "narracion",
          "texto": "Una copa de coñac, llena hasta la marca de siempre. El borde no tiene huella de labios."
        }
      ]
    },
    {
      "id": "ESC-03",
      "titulo": "La puerta de la galería",
      "grupo": "escena",
      "tipo": "tema",
      "cap": 1,
      "pide": [],
      "da": [
        "P03"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "narracion",
          "texto": "Abierta de par en par. Por fuera solo abre con llave; por dentro basta la manija. Nada forzado. La alfombra está empapada en una franja de un metro. No hay barro, ni una pisada marcada."
        }
      ]
    },
    {
      "id": "ESC-04",
      "titulo": "La butaca",
      "grupo": "escena",
      "tipo": "tema",
      "cap": 1,
      "pide": [],
      "da": [
        "P04"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "narracion",
          "texto": "Un pañuelo de lino, doblado a medias, con las iniciales B. V."
        }
      ]
    },
    {
      "id": "ESC-05",
      "titulo": "El sobre",
      "grupo": "escena",
      "tipo": "tema",
      "cap": 1,
      "pide": [],
      "da": [
        "P05"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "narracion",
          "texto": "Sobre de «Salcedo, abogados», abierto. Dentro, un borrador fechado el 16 de septiembre con una nota a lápiz: «Notaría, jueves 18»."
        },
        {
          "tipo": "acotacion",
          "texto": "*Texto del borrador, legible completo:*"
        },
        {
          "tipo": "documento",
          "lineas": [
            "Primero. A mi sobrina Beatriz Villanueva, una renta mensual mientras permanezca soltera.",
            "Segundo. Retiro mi garantía a las deudas de la trilladora (la planta de café) Gaviria.",
            "Tercero. Nombro encargado de la herencia a un banco de Medellín, que revisará las cuentas administradas hasta hoy.",
            "Cuarto. Cesa la beca que sostengo a la señorita Carmen Vélez.",
            "Quinto. A don Clodomiro Pérez, la casa pequeña del cafetal.",
            "Sexto. El resto, a la Sociedad de San Vicente de Paúl."
          ]
        }
      ]
    },
    {
      "id": "ESC-06",
      "titulo": "La agenda",
      "grupo": "escena",
      "tipo": "tema",
      "cap": 1,
      "pide": [],
      "da": [
        "P06"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "narracion",
          "texto": "En la hoja del miércoles 17, con letra firme: «8 a. m. Dr. Ocampo. Guardarle una cápsula. Cigarrera»."
        }
      ]
    },
    {
      "id": "ESC-07",
      "titulo": "El cuerpo",
      "grupo": "escena",
      "tipo": "tema",
      "cap": 1,
      "pide": [
        "ESC-03"
      ],
      "da": [
        "P07"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Marulanda",
          "texto": "«Por lo frío que está, yo diría que murió entre las nueve y media y las diez. Es un primer cálculo. Si usted averigua desde cuándo está abierta esa puerta, me lo cuenta y lo corrijo.»"
        }
      ]
    },
    {
      "id": "CLO-01",
      "titulo": "Treinta y un años",
      "grupo": "clodomiro",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Desde cuándo está en la casa?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«Desde el año veintiuno. Entré de muchacho de adentro, a servirle al papá de don Augusto. Veo de lejos como un gavilán, de cerca ya no tanto. Eso no se lo había contado a nadie, pues, porque a un mayordomo que no ve lo jubilan.»"
        }
      ]
    },
    {
      "id": "CLO-02",
      "titulo": "La ronda de las ocho y cuarto",
      "grupo": "clodomiro",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "CLO-01"
      ],
      "da": [
        "P08"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Cuénteme la noche desde la cena, sin saltarse nada que le parezca bobo.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«A las ocho menos cinco puse en el platillo de plata la cápsula de la noche, de la caja que deja la doctora. La dejé en el cuarto de servicio y bajé por café, que el patrón quería recibir visita temprano. Molí lo de dos cafeteras. A las ocho y cuarto le llevé la cápsula y el coñac. Cerré la puerta de la galería, porque ya llovía. De afuera no se abre sin llave. Sacudí la butaca y acomodé los cojines.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Había algo en la butaca?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«Nada, señor. La dejé como un altar. Él se tomó la cápsula delante de mí. Desde hace unos días me pedía que me quedara a ver.»"
        }
      ]
    },
    {
      "id": "CLO-03",
      "titulo": "El café de las ocho",
      "grupo": "clodomiro",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "CLO-02"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Café para las ocho de la mañana?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«Lo dijo en la mesa, bien alto, cuando traían el postre. La cocinera no madruga, así que me toca dejar el grano molido. Cuando subí de la bodega, la doctora estaba en el lavadero del cuarto de servicio, lavándose las manos. Me preguntó si se me ofrecía ayuda. A las ocho y diez entró la señorita Beatriz y se llevó la llave de la galería. No le pregunté para qué.»"
        }
      ]
    },
    {
      "id": "CLO-04",
      "titulo": "Quién preguntó",
      "grupo": "clodomiro",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "CLO-03"
      ],
      "da": [
        "P13"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Alguien quiso saber a quién esperaba don Augusto?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«La doctora y el doctor Salcedo, cada uno por su lado, apenas se levantó la mesa. A los dos les dije lo mismo: viene el doctor Ocampo, de Manizales.»"
        }
      ]
    },
    {
      "id": "CLO-05",
      "titulo": "Las diez",
      "grupo": "clodomiro",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "CLO-02"
      ],
      "da": [
        "P10"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Usted dijo que subía a las diez.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«Y a las diez toqué para alumbrarle la escalera. No me dejó pasar. Me dijo: todavía no subo. Y que mañana le cambiara la bombilla, que la lámpara estaba echando una luz amarilla, con un cerco. Esa bombilla la puse yo el sábado.»"
        }
      ]
    },
    {
      "id": "CLO-06",
      "titulo": "La libreta del teléfono",
      "grupo": "clodomiro",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "P09"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Quién llama desde esta casa?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«Todo el que quiera, pero queda apuntado, porque la larga distancia se cobra. Mire usted. Cinco y cuarenta, don Augusto, Manizales, doctor Ocampo. Ocho y media, don Lorenzo, Manizales. Once y veinte, doctor Salcedo, la policía.»"
        }
      ]
    },
    {
      "id": "CLO-07",
      "titulo": "Las once",
      "grupo": "clodomiro",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "CLO-02"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Qué encontró a las once?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«Fui a recoger la copa y el platillo, que es lo último que hago. Lo vi en el suelo. La puerta de la galería abierta, y yo la había cerrado. El platillo no estaba.»"
        }
      ]
    },
    {
      "id": "CLO-08",
      "titulo": "La señorita al final de la noche",
      "grupo": "clodomiro",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "P21"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Vio subir a alguien antes de las once?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«A la señorita Beatriz, faltando diez. Iba con las zapatillas en la mano y el ruedo del vestido chorreando. Bajó con otro. En la percha de su cuarto dejó el primero, todavía mojado hasta media pierna.»"
        }
      ]
    },
    {
      "id": "CLO-09",
      "titulo": "Don Augusto y la doctora",
      "grupo": "clodomiro",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "P12"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Cómo se llevaban el patrón y su médica?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«Como hermanos hasta julio. El último jueves de julio la tuvo una hora encerrada en la biblioteca. Al abrir la puerta le oí decir: después del dieciocho no quiero verla en esta casa. Ella siguió viniendo los jueves, como si nada.»"
        }
      ]
    },
    {
      "id": "CLO-10",
      "titulo": "La casa en estas semanas",
      "grupo": "clodomiro",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "D13"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Ha habido alguna novedad en la casa?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«Ratas en la bodega, desde agosto. Le encargué veneno a la señorita Beatriz, que iba para Aguadas, y me lo trajo el doce. Y don Augusto, malo del estómago. Eso es todo lo nuevo.»"
        }
      ]
    },
    {
      "id": "BEA-01",
      "titulo": "La velada",
      "grupo": "beatriz",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "D01"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Dónde estuvo mientras duró el recital?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Beatriz",
          "texto": "«En el salón. Salí una vez al baño de visitas, cosa de quince minutos, hacia las diez y cuarto. No miré el reloj.»"
        }
      ]
    },
    {
      "id": "BEA-02",
      "titulo": "El recital",
      "grupo": "beatriz",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "BEA-01"
      ],
      "da": [
        "P20"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Se perdió mucho de la música?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Beatriz",
          "texto": "«Casi nada. Desde el baño de visitas se oía clarísimo. Carmen sostuvo el último compás del Nocturno tanto que pensé que se le había olvidado soltar el pedal.»"
        }
      ]
    },
    {
      "id": "BEA-03",
      "titulo": "El pañuelo",
      "grupo": "beatriz",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "ESC-04"
      ],
      "da": [
        "D03"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Hay un pañuelo suyo en la butaca de su tío.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Beatriz",
          "texto": "«Lo perdí hace semanas. Se lo comenté a Clodomiro un domingo.»"
        }
      ]
    },
    {
      "id": "BEA-04",
      "titulo": "Su tío",
      "grupo": "beatriz",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Se querían?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Beatriz",
          "texto": "«A ratos. Me crio desde los doce años y me lo cobró todos los días. El domingo siete me anunció que cambiaba el testamento. Lo dijo mientras partía una arepa, mirando a ver qué cara ponía yo.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Y qué cara puso?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Beatriz",
          "texto": "«Ninguna. Eso lo enfurecía.»"
        }
      ]
    },
    {
      "id": "BEA-05",
      "titulo": "Los domingos",
      "grupo": "beatriz",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Qué hacía aquí los domingos?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Beatriz",
          "texto": "«Acompañarlo. Clodomiro sale, así que yo le sirvo la comida y le llevo la cápsula con un vaso de agua. De la caja de la doctora, una por noche. No sé qué tienen. Nunca se me ocurrió preguntar.»"
        }
      ]
    },
    {
      "id": "BEA-06",
      "titulo": "Aguadas",
      "grupo": "beatriz",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "CLO-10"
      ],
      "da": [
        "D02"
      ],
      "conf": -1,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Estuvo en Aguadas en agosto?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Beatriz",
          "texto": "*Mira la puerta cerrada antes de contestar.* «No.»"
        }
      ]
    },
    {
      "id": "BEA-07",
      "titulo": "Carmen",
      "grupo": "beatriz",
      "tipo": "tema",
      "cap": 3,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": "abierto",
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Qué le debe a la señorita Vélez?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Beatriz",
          "texto": "«Todo lo que no se paga. Cuando éramos niñas ella cargaba con mis travesuras y yo la dejaba. Ya es hora de que alguien me lo reproche.»"
        }
      ]
    },
    {
      "id": "CF-BEA-1",
      "titulo": "El baño de visitas",
      "grupo": "beatriz",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D01",
        "P20"
      ],
      "da": [
        "D14"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Desde el baño de visitas el piano llega apagado. Solo hay un cuarto desde donde se oye como usted lo contó, y con una puerta abierta.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Beatriz",
          "texto": "*Tarda en contestar.* «Entré por la galería. Contaba con que ya habría subido. Quería leer ese papel antes de que se firmara. Llevaba la llave. No me hizo falta: la puerta estaba abierta.»"
        }
      ]
    },
    {
      "id": "CF-BEA-2",
      "titulo": "Lo que vio",
      "grupo": "beatriz",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D14",
        "P18"
      ],
      "da": [
        "D15"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Salió a las diez y diez. Dígame qué encontró.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Beatriz",
          "texto": "«Estaba en el suelo, con la cara contra la alfombra. No respiraba, o yo no quise acercarme lo suficiente para saberlo. Busqué el sobre de todos modos. Eso es lo peor que he hecho en mi vida. Oí el picaporte del corredor y me quedé quieta. Cuando la manija volvió a su sitio, salí corriendo bajo la lluvia.»"
        }
      ]
    },
    {
      "id": "CF-BEA-3",
      "titulo": "El pañuelo",
      "grupo": "beatriz",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D03",
        "P08"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«A las ocho y cuarto esa butaca estaba vacía. Clodomiro la sacudió.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Beatriz",
          "texto": "«Entonces se me cayó esta noche. Ya sabe cuándo, si ha hablado con quien sabe.»"
        }
      ]
    },
    {
      "id": "CF-BEA-4",
      "titulo": "La lata",
      "grupo": "beatriz",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D02",
        "P15"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Hay en la bodega una lata de veneno para ratas con el precinto de la farmacia de Aguadas. Sin abrir.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Beatriz",
          "texto": "«Fui. La compré para Clodomiro. Cuando oí a la doctora decir arsénico, supe lo que iban a pensar.»"
        }
      ]
    },
    {
      "id": "LOR-01",
      "titulo": "Después de la cena",
      "grupo": "lorenzo",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "D04"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Cuándo vio a don Augusto por última vez?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Lorenzo",
          "texto": "«En la mesa. Se encerró con sus papeles y yo me fui a oír música, que buena falta me hacía.»"
        }
      ]
    },
    {
      "id": "LOR-02",
      "titulo": "El salón",
      "grupo": "lorenzo",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "P18"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Quién salió durante el recital?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Lorenzo",
          "texto": "«Yo fumaba en la puerta que da a la galería. A las diez y diez, cuando empezó esa pieza lenta, la señorita Beatriz pasó a mi lado y cogió galería adelante, hacia el oriente. A las diez y cuarto se levantó Salcedo, que iba por hielo, y salió al vestíbulo. A la cocina se va por el comedor, pero no soy yo quién para enseñarle la casa a un abogado.»"
        }
      ]
    },
    {
      "id": "LOR-03",
      "titulo": "La doctora",
      "grupo": "lorenzo",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Y la doctora?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Lorenzo",
          "texto": "«Salió un rato antes de las diez. Volvió pálida, o así la vi, y le acerqué un vaso de agua. De ahí no se movió hasta los gritos de Clodomiro.»"
        }
      ]
    },
    {
      "id": "LOR-04",
      "titulo": "La trilladora",
      "grupo": "lorenzo",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "ESC-05"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«El borrador retira la garantía de su trilladora.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Lorenzo",
          "texto": "«Y con eso el Banco me la quita antes de Navidad. Me lo advirtió a principios de mes. Treinta familias comen de esa trilladora, inspector. No se lo digo para ablandarlo. Se lo digo porque es lo que me tiene sin dormir.»"
        }
      ]
    },
    {
      "id": "LOR-05",
      "titulo": "La llamada",
      "grupo": "lorenzo",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "CLO-06"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«A las ocho y media telefoneó a Manizales.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Lorenzo",
          "texto": "«A mi señora. Le dije que tenía que ser esta noche. Hablaba del plazo extra.»"
        }
      ]
    },
    {
      "id": "LOR-06",
      "titulo": "La casa",
      "grupo": "lorenzo",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Conoce las costumbres de la casa?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Lorenzo",
          "texto": "«Las que conoce cualquiera que haya cenado aquí. A las diez sube, y el que se queda abajo puede beberse su coñac.»"
        }
      ]
    },
    {
      "id": "CF-LOR-1",
      "titulo": "La biblioteca",
      "grupo": "lorenzo",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D04",
        "P09"
      ],
      "da": [
        "P23"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Usted anunció por teléfono que sería esta noche, y esta noche él no salió de la biblioteca.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Lorenzo",
          "texto": "*Saca un papel doblado del bolsillo interior.* «Entré a las nueve menos veinticinco. Le puse delante el papel del plazo extra. Me dijo que firmara el Niño Dios. Ahí tiene: sin firma. Si la hubiera falsificado no la andaría cargando.»"
        }
      ]
    },
    {
      "id": "CF-LOR-2",
      "titulo": "Cómo lo dejó",
      "grupo": "lorenzo",
      "tipo": "confrontacion",
      "modo": "pregunta",
      "cap": 3,
      "pide": [
        "P23"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Cómo estaba cuando salió?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Lorenzo",
          "texto": "«Insultándome con buena voz. Sano, para lo que venía estando.»"
        }
      ]
    },
    {
      "id": "LOR-07",
      "titulo": "Después de encontrarlo",
      "grupo": "lorenzo",
      "tipo": "tema",
      "cap": 3,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Qué pasó cuando Clodomiro gritó?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Lorenzo",
          "texto": "«La doctora se arrodilló, le tomó el cuello y dijo: fue el corazón, subámoslo a su cama. Yo ya le había metido las manos bajo los hombros cuando Salcedo me paró en seco. Dijo que había una puerta abierta y un pañuelo de mujer, y que ahí nadie movía nada.»"
        }
      ]
    },
    {
      "id": "ISA-01",
      "titulo": "Su paciente",
      "grupo": "isabel",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿De qué padecía?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«Del corazón, desde el cuarenta y ocho. Desde agosto, además, cansancio, hormigueo en los dedos y el estómago revuelto. Lo atribuí a los años y al genio. El jueves pasado le añadí digital a las cápsulas. Aquí está mi libreta, con la fecha. Léala usted mismo.»"
        }
      ]
    },
    {
      "id": "ISA-02",
      "titulo": "La visita de las diez menos cuarto",
      "grupo": "isabel",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "D11"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Lo vio durante el recital?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«A las diez menos cuarto. Fui a tomarle el pulso. Estaba cansado y de mal humor, nada que no le conociera. Salí antes de las diez.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Retiró algo del escritorio? ¿Un platillo?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«Ni lo vi. Para eso está Clodomiro.»"
        }
      ]
    },
    {
      "id": "ISA-03",
      "titulo": "El legado",
      "grupo": "isabel",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "ISA-01"
      ],
      "da": [
        "D07"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Qué pierde usted con esta muerte?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«En junio brindó por mi dispensario delante de media mesa. Pregúntele a don Lorenzo, que alzó la copa. Eso se firmaba el jueves. Pregúnteme si me convenía que muriera un martes.»"
        }
      ]
    },
    {
      "id": "ISA-04",
      "titulo": "La visita de mañana",
      "grupo": "isabel",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "D08"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Sabía que esperaba a alguien por la mañana?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«Oí lo del café. No sabía a quién.»"
        }
      ]
    },
    {
      "id": "ISA-05",
      "titulo": "Quien quiso apartarla",
      "grupo": "isabel",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "D09"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Alguien en esta casa desconfiaba de su tratamiento?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«Hace unas semanas alguien le metió en la cabeza que yo lo atiborraba de remedios, que buscara otro médico. No diré nombres. Fíjese a quién le sobran los domingos.»"
        }
      ]
    },
    {
      "id": "ISA-06",
      "titulo": "La pregunta de la sobrina",
      "grupo": "isabel",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "ISA-05"
      ],
      "da": [
        "D10"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Termine lo que empezó.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«Esta tarde, en la sala, poco antes de la campana de la cena, Beatriz me preguntó si el arsénico en dosis pequeñas podía pasar por enfermedad de viejo. Le contesté como a una estudiante curiosa. Dios me perdone.»"
        }
      ]
    },
    {
      "id": "ISA-07",
      "titulo": "Sus estudios",
      "grupo": "isabel",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "D12"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Dónde se hizo médica?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«En Quito. Volví en el treinta y dos y aquí me quedé. A estas veredas no sube nadie más.»"
        }
      ]
    },
    {
      "id": "ISA-08",
      "titulo": "La puerta de la galería",
      "grupo": "isabel",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "ISA-02"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«A las diez menos cuarto, ¿esa puerta estaba abierta?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«Cerrada. Hacía frío.»"
        }
      ]
    },
    {
      "id": "ISA-09",
      "titulo": "El dispensario",
      "grupo": "isabel",
      "tipo": "tema",
      "cap": 3,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": "abierto",
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Hábleme del dispensario.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«Los lunes hay fila desde las cinco. Niños con lombrices, hombres con la pierna abierta por el machete. He recibido más de trescientos partos. Cuando yo falte, bajarán a Manizales o no bajarán.»"
        }
      ]
    },
    {
      "id": "CF-ISA-1",
      "titulo": "El legado",
      "grupo": "isabel",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D07",
        "P05"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«El borrador de hoy reparte la herencia en seis puntos. Su dispensario no está en ninguno.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "*Lee despacio, hasta el final.* «Entonces me engañó a mí también. Con un muerto no se puede discutir.»"
        }
      ]
    },
    {
      "id": "CF-ISA-2",
      "titulo": "El nombre del visitante",
      "grupo": "isabel",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D08",
        "P13"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Clodomiro dice que usted preguntó quién venía y que él le dio el nombre.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«Habré preguntado. No retuve el nombre. Tenía la cabeza en otra cosa.»"
        }
      ]
    },
    {
      "id": "CF-ISA-3",
      "titulo": "Quién apartaba a quién",
      "grupo": "isabel",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D09",
        "P12"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Quien no quería verla en esta casa era él, y puso fecha.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«Clodomiro oye medias frases y las cose a su manera. Don Augusto me despidió cuatro veces en veinte años.»"
        }
      ]
    },
    {
      "id": "CF-ISA-4",
      "titulo": "La hora de la pregunta",
      "grupo": "isabel",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D10",
        "P19"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Hasta la campana, la señorita Beatriz no se separó del piano.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«Habrá sido otro día. Una se confunde a estas horas.»"
        }
      ]
    },
    {
      "id": "CF-ISA-5",
      "titulo": "El platillo",
      "grupo": "isabel",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D11",
        "P14"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«El platillo apareció lavado en el baño de visitas, que queda entre la biblioteca y el salón.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«Por ese baño pasó más de una mujer. Pregúntele a la señorita, que dice haber estado allí.»"
        }
      ]
    },
    {
      "id": "CF-ISA-6",
      "titulo": "El diploma",
      "grupo": "isabel",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D12",
        "P17"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«En Bogotá no figura título suyo, ni registrado ni reconocido.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "*Se desprende el broche del cuello, lo mira durante un rato largo y vuelve a prenderlo.* «Aprobé todo. Me faltó la tesis y la plata para volver a defenderla. He mentido veinte años sobre un papel, inspector. No sobre una sola de las vidas que salvé. Entre eso y lo que usted está pensando hay un trecho, y le toca caminarlo.»"
        }
      ]
    },
    {
      "id": "ROD-01",
      "titulo": "El borrador",
      "grupo": "rodrigo",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "ESC-05"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Ese sobre es suyo.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Rodrigo",
          "texto": "«Se lo entregué a las ocho y veinte y salí a las ocho y media. Lo íbamos a firmar el jueves. El contenido ya lo leyó, así que no violo nada confirmándolo.»"
        }
      ]
    },
    {
      "id": "ROD-02",
      "titulo": "El hielo",
      "grupo": "rodrigo",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "D05"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Salió del salón?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Rodrigo",
          "texto": "«A las diez y cuarto, por hielo. Volví antes de las diez y media.»"
        }
      ]
    },
    {
      "id": "ROD-03",
      "titulo": "Las cuentas",
      "grupo": "rodrigo",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "ESC-05"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Un banco iba a revisar las cuentas que usted administra.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Rodrigo",
          "texto": "«Que revisen.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Sin cuidado?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Rodrigo",
          "texto": "*Una pausa.* «Hay préstamos que me hice y que pensaba reponer con la cosecha. No es un honor. Tampoco es un homicidio.»"
        }
      ]
    },
    {
      "id": "ROD-04",
      "titulo": "La visita",
      "grupo": "rodrigo",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "CLO-04"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Preguntó quién venía mañana.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Rodrigo",
          "texto": "«Temí que fuera el revisor del banco. Cuando oí que era un médico me volvió el alma al cuerpo.»"
        }
      ]
    },
    {
      "id": "ROD-05",
      "titulo": "A las once",
      "grupo": "rodrigo",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Por qué llamó a la policía, si la doctora hablaba del corazón?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Rodrigo",
          "texto": "«Porque lo quería subir a la cama. He visto demasiados pleitos nacer de un cuerpo movido. Había una puerta abierta que Clodomiro cierra siempre y un pañuelo de mujer en la butaca. Me opuse. Ella insistió dos veces.»"
        }
      ]
    },
    {
      "id": "ROD-06",
      "titulo": "Las costumbres",
      "grupo": "rodrigo",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿A qué hora solía acostarse su cliente?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Rodrigo",
          "texto": "«A las diez. Podía uno poner el reloj por él.»"
        }
      ]
    },
    {
      "id": "CF-ROD-1",
      "titulo": "El hielo",
      "grupo": "rodrigo",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D05",
        "P18"
      ],
      "da": [
        "P22"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Salió al vestíbulo. La cocina queda para el otro lado.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Rodrigo",
          "texto": "«Fui a la biblioteca a sacar un pagaré mío del cajón, contando con que ya estaría arriba. Llegué a la puerta a las diez y dieciocho, por el reloj de pie. Oí pasar hojas. Pensé que no había subido, solté la manija y me fui por el hielo para no llegar con las manos vacías.»"
        }
      ]
    },
    {
      "id": "CF-ROD-2",
      "titulo": "Quién pasaba las hojas",
      "grupo": "rodrigo",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "P22",
        "D15"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«No era él.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Rodrigo",
          "texto": "*Se sienta.* «Entonces yo no tengo prueba de que estuviera vivo. Y alguien tiene que haber pasado un susto de muerte al oírme.»"
        }
      ]
    },
    {
      "id": "ROD-07",
      "titulo": "Lo que sabía de la doctora",
      "grupo": "rodrigo",
      "tipo": "tema",
      "cap": 3,
      "pide": [
        "P17"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Esa carta la pidió usted.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Rodrigo",
          "texto": "«Para formalizar el legado necesitaba su registro. Cuando llegó la respuesta, don Augusto me prohibió hablar. Le pregunté cómo podía seguir tragando sus cápsulas. Me contestó: veinte años me ha tenido vivo sin diploma, que me aguante hasta el dieciocho. Después le pedí que quitáramos el legado, y estuvo de acuerdo. Callé por él, y esta noche seguí callando por mí.»"
        }
      ]
    },
    {
      "id": "CAR-01",
      "titulo": "El programa",
      "grupo": "carmen",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "P19"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Tiene el programa de la velada?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Carmen",
          "texto": "«Aquí. Apunto con lápiz a qué hora empiezo cada pieza, para el examen del conservatorio. Y arriba, el ensayo.»"
        },
        {
          "tipo": "acotacion",
          "texto": "*Programa, con las anotaciones a lápiz:*"
        },
        {
          "tipo": "documento",
          "lineas": [
            "Ensayo, 5:30 a 6:55. B. pasa las hojas.",
            "9:15 Mozart, Fantasía en re menor",
            "9:32 Chopin, dos mazurcas",
            "9:50 Schubert, Impromptu",
            "10:10 Chopin, Nocturno en si bemol menor",
            "10:17 Chopin, Polonesa *(tachado; encima: 10:25)*"
          ]
        }
      ]
    },
    {
      "id": "CAR-02",
      "titulo": "Quién estaba",
      "grupo": "carmen",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [
        "D06"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Estuvo la señorita Beatriz toda la noche?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Carmen",
          "texto": "«Toda. No se movió.»"
        }
      ]
    },
    {
      "id": "CAR-03",
      "titulo": "La sala",
      "grupo": "carmen",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Se oye el piano en el resto de la casa?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Carmen",
          "texto": "«En el corredor y en el baño de visitas llega tapado, como detrás de una cobija. En la biblioteca, con la puerta de la galería abierta, suena como si el piano estuviera adentro. Cerrada es apenas un rumor. Don Augusto la mandaba cerrar cuando yo estudiaba.»"
        }
      ]
    },
    {
      "id": "CAR-04",
      "titulo": "La doctora",
      "grupo": "carmen",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Recuerda movimientos de la doctora Montoya?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Carmen",
          "texto": "«Salió antes de las diez menos cuarto. Regresó con el impromptu empezado y se sentó frente a mí. Ahí estaba todavía cuando gritó Clodomiro.»"
        }
      ]
    },
    {
      "id": "CAR-05",
      "titulo": "La beca",
      "grupo": "carmen",
      "tipo": "tema",
      "cap": 2,
      "pide": [
        "ESC-05"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«El borrador suprime su beca.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Carmen",
          "texto": "«No sabía que ya estaba escrito. Me lo contó Beatriz el domingo en la noche. Sin esa plata dejo el conservatorio en diciembre.»"
        }
      ]
    },
    {
      "id": "CAR-06",
      "titulo": "La llamada",
      "grupo": "carmen",
      "tipo": "tema",
      "cap": 2,
      "pide": [],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Oyó algo antes del recital?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Carmen",
          "texto": "«Un hombre en el teléfono del vestíbulo, de espaldas. Dijo: tiene que ser esta noche. Se me quedó sonando.»"
        }
      ]
    },
    {
      "id": "CF-CAR-1",
      "titulo": "La pausa",
      "grupo": "carmen",
      "tipo": "confrontacion",
      "modo": "prueba",
      "cap": 3,
      "pide": [
        "D06",
        "P19"
      ],
      "da": [
        "D16"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Entre el Nocturno y la Polonesa pasaron quince minutos en el reloj y siete en el papel que usted había previsto.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Carmen",
          "texto": "*Mira el lápiz tachado.* «La estaba esperando. Me dijo que iba a leer una cosa y que tocara fuerte cuando volviera. Se fue cuando empecé el Nocturno. Entró por la puerta de la galería con las mejillas encendidas y el vestido mojado.»"
        }
      ]
    },
    {
      "id": "CAR-07",
      "titulo": "Lo que no hizo",
      "grupo": "carmen",
      "tipo": "tema",
      "cap": 3,
      "pide": [
        "D16"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Usted salió?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Carmen",
          "texto": "«No me levanté del banco hasta los gritos. Tenía a todos delante.»"
        }
      ]
    },
    {
      "id": "REG-01",
      "titulo": "El baño de visitas",
      "grupo": "registros",
      "tipo": "tema",
      "cap": 3,
      "pide": [
        "CLO-07"
      ],
      "da": [
        "P14"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "narracion",
          "texto": "En el armario bajo el lavamanos, envuelto en una toalla de manos, el platillo de plata. Está lavado y todavía húmedo. En el borde del grabado queda una raya de polvo blanco que el agua no alcanzó."
        }
      ]
    },
    {
      "id": "REG-02",
      "titulo": "La bodega",
      "grupo": "registros",
      "tipo": "tema",
      "cap": 3,
      "pide": [
        "CLO-10"
      ],
      "da": [
        "P15"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "narracion",
          "texto": "En el estante alto, una lata de veneno para ratas con la etiqueta de una farmacia de Aguadas, fechada el 12 de agosto. El precinto de papel está entero."
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«Así estaba a las ocho de la noche cuando bajé por el café. No la he querido abrir: les tengo más miedo a esos polvos que a las ratas.»"
        }
      ]
    },
    {
      "id": "REG-03",
      "titulo": "El maletín y las cuentas de la botica",
      "grupo": "registros",
      "tipo": "tema",
      "cap": 3,
      "pide": [
        "ISA-01"
      ],
      "da": [
        "P16"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "narracion",
          "texto": "La doctora entrega el maletín sin que se lo pidan dos veces. Las facturas de la botica las guarda Clodomiro, porque las paga la casa."
        },
        {
          "tipo": "narracion",
          "texto": "Desde agosto el dispensario pide preparados de arsénico en mayor cantidad que en todo el semestre anterior. El lunes 15 se despachó un frasco nuevo de digital. La libreta de la doctora anota lo que gastó en las cápsulas de la semana. En el frasco falta mucho más que eso."
        },
        {
          "tipo": "dialogo",
          "quien": "Isabel",
          "texto": "«Atendí dos urgencias. No todo se apunta.»"
        }
      ]
    },
    {
      "id": "REG-04",
      "titulo": "La caja del escritorio",
      "grupo": "registros",
      "tipo": "tema",
      "cap": 3,
      "pide": [
        "CLO-09"
      ],
      "da": [
        "P17"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "narracion",
          "texto": "Clodomiro entrega la llave. Bajo las escrituras hay una carta con membrete de Bogotá, fechada el 25 de julio y recibida el 28: «En respuesta a la consulta del doctor Salcedo, no figura en esta oficina título de médico, registrado ni reconocido, a nombre de la señora Isabel Montoya.»"
        }
      ]
    },
    {
      "id": "REG-05",
      "titulo": "La cigarrera",
      "grupo": "registros",
      "tipo": "tema",
      "cap": 3,
      "pide": [
        "ESC-06"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "narracion",
          "texto": "Entre dos tabacos, envuelta en un papel de seda con la fecha «sáb. 13», una cápsula de las de la doctora."
        },
        {
          "tipo": "dialogo",
          "quien": "Marulanda",
          "texto": "«Eso se va para el laboratorio. No me pida resultado antes del mediodía.»"
        }
      ]
    },
    {
      "id": "CLO-11",
      "titulo": "La semana buena",
      "grupo": "clodomiro",
      "tipo": "tema",
      "cap": 3,
      "pide": [
        "ISA-01"
      ],
      "da": [
        "P11"
      ],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Desde agosto estuvo enfermo. ¿Hubo algún respiro?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«La semana que la doctora estuvo por fuera, de fines de agosto al tres de septiembre. Las cápsulas las mandó la botica. Don Augusto dejó de quejarse de las manos y pidió fríjoles dos días seguidos. El domingo de esa semana se los sirvió la señorita, como siempre. Cuando la doctora volvió, volvió el mal.»"
        }
      ]
    },
    {
      "id": "CLO-12",
      "titulo": "Las cápsulas contadas",
      "grupo": "clodomiro",
      "tipo": "tema",
      "cap": 3,
      "pide": [
        "ESC-06"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«¿Por qué guardaría una cápsula?»"
        },
        {
          "tipo": "dialogo",
          "quien": "Clodomiro",
          "texto": "«El seis me mandó contarlas. Estaban completas. Después me pidió que me quedara mirando mientras se tomaba la de cada noche. No me dijo qué temía.»"
        }
      ]
    },
    {
      "id": "MAR-01",
      "titulo": "La puerta abierta",
      "grupo": "marulanda",
      "tipo": "tema",
      "cap": 3,
      "pide": [
        "X1"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«A las ocho y cuarto estaba cerrada. A las diez él hablaba. A las once, abierta.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Marulanda",
          "texto": "«Entonces se me enfrió más rápido de lo que calculé. Corrijo: entre las diez y las diez y veinte.»"
        }
      ]
    },
    {
      "id": "MAR-02",
      "titulo": "La lámpara amarilla",
      "grupo": "marulanda",
      "tipo": "tema",
      "cap": 3,
      "pide": [
        "P10",
        "ISA-01"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Mondragón",
          "texto": "«Vio amarillo, con un cerco, bajo una bombilla nueva.»"
        },
        {
          "tipo": "dialogo",
          "quien": "Marulanda",
          "texto": "«La digitalina, cuando sobra, puede hacer ver así. Y fíjese que no es un hombre sano envenenado de golpe. La libreta de la doctora la anota desde el jueves: cinco días acumulándose, porque el cuerpo la suelta muy despacio. Además, el corazón ya venía sensible y descompensado por semanas de lo que le marcó las uñas, que me huele a arsénico. Sobre eso, una sola toma concentrada lo remata en un par de horas. Lo que dice la libreta no explica esa última toma.»"
        }
      ]
    },
    {
      "id": "MAR-03",
      "titulo": "La copa",
      "grupo": "marulanda",
      "tipo": "tema",
      "cap": 3,
      "pide": [
        "P02"
      ],
      "da": [],
      "conf": 0,
      "solo": null,
      "bloques": [
        {
          "tipo": "dialogo",
          "quien": "Marulanda",
          "texto": "«Un hombre que toma coñac todas las noches y esta no lo prueba es un hombre que ya se sentía mal.»"
        }
      ]
    }
  ],
  "pistas": [
    {
      "id": "P01",
      "nombre": "Franjas en las uñas",
      "descripcion": "Una franja blanca en cada uña, a pocos milímetros de la base de la uña. El médico forense calcula cinco o seis semanas",
      "origen": "ESC-01"
    },
    {
      "id": "P02",
      "nombre": "Copa llena",
      "descripcion": "El coñac de la noche, sin probar",
      "origen": "ESC-02"
    },
    {
      "id": "P03",
      "nombre": "Puerta de la galería",
      "descripcion": "Abierta, nada forzado, alfombra mojada y sin barro. Por fuera solo abre con llave",
      "origen": "ESC-03"
    },
    {
      "id": "P04",
      "nombre": "Pañuelo B. V.",
      "descripcion": "De lino, en la butaca",
      "origen": "ESC-04"
    },
    {
      "id": "P05",
      "nombre": "Borrador del 16 de septiembre",
      "descripcion": "Seis disposiciones. Firma prevista el jueves 18",
      "origen": "ESC-05"
    },
    {
      "id": "P06",
      "nombre": "Agenda del miércoles",
      "descripcion": "«8 a. m. Dr. Ocampo. Guardarle una cápsula. Cigarrera»",
      "origen": "ESC-06"
    },
    {
      "id": "P07",
      "nombre": "Primer informe",
      "descripcion": "Muerte entre las 21:30 y las 22:00, calculada por el enfriamiento",
      "origen": "ESC-07"
    },
    {
      "id": "P08",
      "nombre": "Ronda de las 20:15",
      "descripcion": "Platillo en el cuarto de servicio desde las 19:55. A las 20:15, cápsula tomada, puerta cerrada, butaca sin nada",
      "origen": "CLO-02"
    },
    {
      "id": "P09",
      "nombre": "Libreta del teléfono",
      "descripcion": "17:40 Augusto a Ocampo. 20:30 Lorenzo a Manizales. 23:20 Salcedo a la policía",
      "origen": "CLO-06"
    },
    {
      "id": "P10",
      "nombre": "La lámpara amarilla",
      "descripcion": "A las 22:00 Augusto habla tras la puerta: no sube todavía y ve luz amarilla con cerco",
      "origen": "CLO-05"
    },
    {
      "id": "P11",
      "nombre": "La semana buena",
      "descripcion": "Del 28 de agosto al 3 de septiembre, con cápsulas de la botica, los males cedieron",
      "origen": "CLO-11"
    },
    {
      "id": "P12",
      "nombre": "«Después del dieciocho»",
      "descripcion": "Augusto a la doctora, el último jueves de julio",
      "origen": "CLO-09"
    },
    {
      "id": "P13",
      "nombre": "Quién preguntó",
      "descripcion": "La doctora y Salcedo supieron a las 19:52 que venía Ocampo",
      "origen": "CLO-04"
    },
    {
      "id": "P14",
      "nombre": "Platillo en el baño de visitas",
      "descripcion": "Lavado, escondido en una toalla, con una raya de polvo blanco",
      "origen": "REG-01"
    },
    {
      "id": "P15",
      "nombre": "Lata de Aguadas",
      "descripcion": "Comprada el 12 de agosto. Precinto intacto",
      "origen": "REG-02"
    },
    {
      "id": "P16",
      "nombre": "Botica y maletín",
      "descripcion": "Más arsénico desde agosto. Del frasco de digital falta más de lo anotado",
      "origen": "REG-03"
    },
    {
      "id": "P17",
      "nombre": "Carta de Bogotá",
      "descripcion": "No figura título de médica a nombre de Isabel Montoya",
      "origen": "REG-04"
    },
    {
      "id": "P18",
      "nombre": "Lo que vio Lorenzo",
      "descripcion": "22:10 Beatriz sale a la galería. 22:15 Rodrigo sale al vestíbulo",
      "origen": "LOR-02"
    },
    {
      "id": "P19",
      "nombre": "Programa de Carmen",
      "descripcion": "Horas de cada pieza, ensayo anotado y Polonesa retrasada a las 22:25",
      "origen": "CAR-01"
    },
    {
      "id": "P20",
      "nombre": "«Se oía clarísimo»",
      "descripcion": "Beatriz describe el final del Nocturno",
      "origen": "BEA-02"
    },
    {
      "id": "P21",
      "nombre": "Vestido mojado",
      "descripcion": "Beatriz sube a las 22:50 con el ruedo empapado",
      "origen": "CLO-08"
    },
    {
      "id": "P22",
      "nombre": "Papeles a las 22:18",
      "descripcion": "Rodrigo oye pasar hojas tras la puerta",
      "origen": "CF-ROD-1"
    },
    {
      "id": "P23",
      "nombre": "Plazo extra sin firmar",
      "descripcion": "Augusto se negó a firmar",
      "origen": "CF-LOR-1"
    }
  ],
  "declaraciones": [
    {
      "id": "D01",
      "quien": "Beatriz",
      "grupo": "beatriz",
      "dice": "Salió al baño de visitas hacia las 22:15"
    },
    {
      "id": "D02",
      "quien": "Beatriz",
      "grupo": "beatriz",
      "dice": "No estuvo en Aguadas"
    },
    {
      "id": "D03",
      "quien": "Beatriz",
      "grupo": "beatriz",
      "dice": "Perdió el pañuelo hace semanas"
    },
    {
      "id": "D04",
      "quien": "Lorenzo",
      "grupo": "lorenzo",
      "dice": "No volvió a ver a Augusto después de la cena"
    },
    {
      "id": "D05",
      "quien": "Rodrigo",
      "grupo": "rodrigo",
      "dice": "Salió por hielo"
    },
    {
      "id": "D06",
      "quien": "Carmen",
      "grupo": "carmen",
      "dice": "Beatriz no se movió del salón"
    },
    {
      "id": "D07",
      "quien": "Isabel",
      "grupo": "isabel",
      "dice": "El legado se firmaba el jueves"
    },
    {
      "id": "D08",
      "quien": "Isabel",
      "grupo": "isabel",
      "dice": "No sabía a quién esperaba"
    },
    {
      "id": "D09",
      "quien": "Isabel",
      "grupo": "isabel",
      "dice": "Alguien quiso apartarla"
    },
    {
      "id": "D10",
      "quien": "Isabel",
      "grupo": "isabel",
      "dice": "Beatriz le preguntó por el arsénico antes de la cena"
    },
    {
      "id": "D11",
      "quien": "Isabel",
      "grupo": "isabel",
      "dice": "Ni vio el platillo"
    },
    {
      "id": "D12",
      "quien": "Isabel",
      "grupo": "isabel",
      "dice": "Se hizo médica en Quito"
    },
    {
      "id": "D13",
      "quien": "Clodomiro",
      "grupo": "clodomiro",
      "dice": "Beatriz trajo veneno de Aguadas"
    },
    {
      "id": "D14",
      "quien": "Beatriz",
      "grupo": "beatriz",
      "dice": "Entró en la biblioteca por la galería"
    },
    {
      "id": "D15",
      "quien": "Beatriz",
      "grupo": "beatriz",
      "dice": "Lo vio en el suelo, buscó el sobre y oyó el picaporte"
    },
    {
      "id": "D16",
      "quien": "Carmen",
      "grupo": "carmen",
      "dice": "Esperó a Beatriz para empezar la Polonesa"
    }
  ],
  "deducciones": [
    {
      "id": "X1",
      "pregunta": "«¿A qué hora murió don Augusto?»",
      "piezas": [
        "P03",
        "P07",
        "P10"
      ],
      "conclusion": "«El frío engañó al termómetro. Murió después de las diez. A esa hora la doctora estaba sentada frente al piano.»",
      "ayudas": {
        "suave": "«Vuelva a la biblioteca y a lo que pasó a las diez.»",
        "directa": "«El primer informe choca con la voz que habló tras la puerta.»"
      }
    },
    {
      "id": "X2",
      "pregunta": "«¿Cuándo llegó el pañuelo a la butaca?»",
      "piezas": [
        "P04",
        "P08"
      ],
      "conclusion": "«El pañuelo llegó a la butaca cuando la cápsula ya estaba tomada.»",
      "ayudas": {
        "suave": "«Pregunte por la ronda del mayordomo.»",
        "directa": "«El pañuelo contra la butaca recién sacudida.»"
      }
    },
    {
      "id": "X3",
      "pregunta": "«¿Dónde estaba Beatriz durante el Nocturno?»",
      "piezas": [
        "P18",
        "P20",
        "P21"
      ],
      "conclusion": "«La muchacha no estuvo en el baño de visitas. Estuvo donde el piano se oye entero.»",
      "ayudas": {
        "suave": "«Mire el plano a las diez y diez.»",
        "directa": "«Lo que ella oyó contra el sitio donde dice haber estado.»"
      }
    },
    {
      "id": "X4",
      "pregunta": "«¿Prueban los papeles que él seguía vivo?»",
      "piezas": [
        "P22",
        "D15"
      ],
      "conclusion": "«Las hojas las pasaba ella. Ese ruido no prueba que él respirara.»",
      "ayudas": {
        "suave": "«Averigüe quién más entró en la biblioteca.»",
        "directa": "«El ruido tras la puerta contra la confesión de Beatriz.»"
      }
    },
    {
      "id": "X5",
      "pregunta": "«¿Se usó el veneno traído de Aguadas?»",
      "piezas": [
        "D13",
        "P15"
      ],
      "conclusion": "«Lo que vino de Aguadas sigue dentro de su lata.»",
      "ayudas": {
        "suave": "«Baje a la bodega.»",
        "directa": "«El encargo del mayordomo contra el precinto de la lata.»"
      }
    },
    {
      "id": "X6",
      "pregunta": "«¿Por qué don Augusto mejoró una semana?»",
      "piezas": [
        "P11",
        "P16"
      ],
      "conclusion": "«Los domingos nunca cambiaron. Cambió quién llenaba las cápsulas.»",
      "ayudas": {
        "suave": "«Pregunte por su salud y revise las cuentas de la botica.»",
        "directa": "«La semana buena contra las facturas.»"
      }
    },
    {
      "id": "X7",
      "pregunta": "«¿Cuándo empezó a sentirse mal esa noche?»",
      "piezas": [
        "P02",
        "P08",
        "P10"
      ],
      "conclusion": "«Empezó a sentirse mal después de la cápsula. Lo que lo mató viajaba en él.»",
      "ayudas": {
        "suave": "«Mire la copa y pregunte por la cápsula.»",
        "directa": "«La copa llena contra su costumbre, y la lámpara contra la bombilla nueva.»"
      }
    },
    {
      "id": "X8",
      "pregunta": "«¿Qué había en juego el dieciocho?»",
      "piezas": [
        "P05",
        "P12",
        "P17"
      ],
      "conclusion": "«El legado ya no existía. Quedaba una carta y una fecha: el dieciocho.»",
      "ayudas": {
        "suave": "«Revise el sobre y la caja del escritorio.»",
        "directa": "«La carta de Bogotá contra la frase de julio.»"
      }
    },
    {
      "id": "X9",
      "pregunta": "«¿Por qué tenía que ser esa noche?»",
      "piezas": [
        "P06",
        "P09",
        "P13"
      ],
      "conclusion": "«Mañana iban a mirarle las uñas. Alguien lo supo a las ocho menos ocho.»",
      "ayudas": {
        "suave": "«Mire la agenda y la libreta del teléfono.»",
        "directa": "«La visita anunciada contra quién preguntó por ella.»"
      }
    }
  ],
  "deduccionFallida": "«Estas cosas son ciertas, pero todavía no se hablan entre sí.»",
  "acusacion": {
    "maxErrores": 3,
    "pasos": [
      {
        "n": 1,
        "tipo": "opcion",
        "pregunta": "Reconstruya cómo murió",
        "instruccion": null,
        "opciones": [
          {
            "clave": "A",
            "texto": "Un veneno rápido en la bebida de la noche, que él mismo se sirvió sin sospechar de nadie."
          },
          {
            "clave": "B",
            "texto": "El veneno de varias semanas, que acabó por vencer sin ayuda a un corazón ya enfermo."
          },
          {
            "clave": "C",
            "texto": "Un exceso de remedio para el corazón, sobre un cuerpo gastado por semanas de veneno."
          },
          {
            "clave": "D",
            "texto": "Un sobresalto con golpe de frío, cuando alguien entró de repente desde la galería."
          }
        ],
        "correcta": "C",
        "exige": [
          "P01",
          "X7"
        ],
        "objecion": "«Eso no explica todo lo que vi en la biblioteca.»"
      },
      {
        "n": 2,
        "tipo": "opcion",
        "pregunta": "¿Qué necesitó hacer el responsable, y cuándo?",
        "instruccion": null,
        "opciones": [
          {
            "clave": "A",
            "texto": "Estar a su lado en la biblioteca entre las diez y las diez y veinte, sin ser visto."
          },
          {
            "clave": "B",
            "texto": "Entrar por la galería mientras sonaba el Nocturno y salir antes de la Polonesa."
          },
          {
            "clave": "C",
            "texto": "Cambiar lo que iba a tomar antes de que se lo sirvieran y borrar después el rastro."
          },
          {
            "clave": "D",
            "texto": "Obligarlo a tomar algo durante una discusión sobre sus papeles y callar luego."
          }
        ],
        "correcta": "C",
        "exige": [
          "X6",
          "X9",
          "P14"
        ],
        "objecion": "«Me describe una presencia. ¿La demuestra o la supone?»"
      },
      {
        "n": 3,
        "tipo": "pareja",
        "pregunta": "¿Qué testimonio de esta noche es falso y qué lo desmiente?",
        "instruccion": "Se elige un testimonio y una pista.",
        "validas": [
          [
            "D08",
            "P13"
          ],
          [
            "D09",
            "P12"
          ],
          [
            "D10",
            "P19"
          ],
          [
            "D07",
            "P05"
          ],
          [
            "D11",
            "P14"
          ]
        ],
        "menores": {
          "parejas": [
            [
              "D01",
              "P20"
            ],
            [
              "D02",
              "P15"
            ],
            [
              "D03",
              "P08"
            ],
            [
              "D04",
              "P09"
            ],
            [
              "D05",
              "P18"
            ],
            [
              "D06",
              "P19"
            ],
            [
              "D12",
              "P17"
            ]
          ],
          "objecion": "«Una mentira, sí. ¿Es la que importa?»"
        },
        "objecion": "«Una cosa no contradice a la otra.»"
      },
      {
        "n": 4,
        "tipo": "opcion",
        "pregunta": "¿Qué evitaba, y desde cuándo?",
        "instruccion": null,
        "opciones": [
          {
            "clave": "A",
            "texto": "Perder una herencia, desde el domingo siete."
          },
          {
            "clave": "B",
            "texto": "La ruina de un negocio, desde principios de septiembre."
          },
          {
            "clave": "C",
            "texto": "Que salieran a la luz unas cuentas, desde que se redactó el borrador."
          },
          {
            "clave": "D",
            "texto": "Perder el nombre, el oficio y la libertad, desde finales de julio."
          }
        ],
        "correcta": "D",
        "exige": [
          "P01",
          "X8"
        ],
        "objecion": "«Sus fechas no casan.»"
      },
      {
        "n": 5,
        "tipo": "multiple",
        "pregunta": "¿Qué explica lo que parecía señalar a otra persona?",
        "instruccion": "Tres respuestas.",
        "subpreguntas": [
          {
            "titulo": "El pañuelo y la puerta",
            "opciones": [
              {
                "clave": "A",
                "texto": "Los dejó quien quería culpar a la sobrina."
              },
              {
                "clave": "B",
                "texto": "La puerta la abrió él mismo; el pañuelo cayó cuando ella entró a buscar el borrador."
              },
              {
                "clave": "C",
                "texto": "Entró un extraño desde el jardín."
              }
            ],
            "correcta": "B"
          },
          {
            "titulo": "El veneno de Aguadas",
            "opciones": [
              {
                "clave": "A",
                "texto": "Nunca se usó."
              },
              {
                "clave": "B",
                "texto": "Se usó en pequeñas cantidades durante los domingos."
              },
              {
                "clave": "C",
                "texto": "Se sustituyó por otro envase."
              }
            ],
            "correcta": "A"
          },
          {
            "titulo": "Los domingos",
            "opciones": [
              {
                "clave": "A",
                "texto": "Quien entregaba la cápsula sabía lo que contenía."
              },
              {
                "clave": "B",
                "texto": "Quien entregaba la cápsula no la había preparado."
              },
              {
                "clave": "C",
                "texto": "Los domingos no tomaba cápsulas."
              }
            ],
            "correcta": "B"
          }
        ],
        "exige": [
          "X3",
          "X5",
          "X6"
        ],
        "objecion": "«Mientras eso siga en pie, un juez dudará.»"
      },
      {
        "n": 6,
        "tipo": "nombre",
        "pregunta": "Nombre",
        "instruccion": null,
        "opciones": [
          {
            "clave": "beatriz",
            "texto": "Beatriz Villanueva"
          },
          {
            "clave": "lorenzo",
            "texto": "Lorenzo Gaviria"
          },
          {
            "clave": "isabel",
            "texto": "Isabel Montoya"
          },
          {
            "clave": "rodrigo",
            "texto": "Rodrigo Salcedo"
          },
          {
            "clave": "carmen",
            "texto": "Carmen Vélez"
          },
          {
            "clave": "clodomiro",
            "texto": "Clodomiro Pérez"
          }
        ],
        "correcta": "isabel",
        "objecion": "«Sus propias pruebas contradicen ese nombre. Revise quién reúne el método, el momento y el motivo.»"
      }
    ]
  },
  "objetivos": [
    {
      "id": "O1-1",
      "capitulo": 1,
      "texto": "Mira con calma la biblioteca.",
      "cuando": {
        "tipo": "tiene",
        "ids": [
          "ESC-01",
          "ESC-02",
          "ESC-03",
          "ESC-04",
          "ESC-05",
          "ESC-06"
        ]
      }
    },
    {
      "id": "O1-2",
      "capitulo": 1,
      "texto": "Pregúntale al médico forense a qué hora murió.",
      "cuando": {
        "tipo": "tiene",
        "ids": [
          "ESC-07"
        ]
      }
    },
    {
      "id": "O2-1",
      "capitulo": 2,
      "texto": "Escucha a las seis personas de la casa.",
      "cuando": {
        "tipo": "uno-de-cada",
        "grupos": [
          "clodomiro",
          "beatriz",
          "lorenzo",
          "isabel",
          "rodrigo",
          "carmen"
        ]
      }
    },
    {
      "id": "O2-2",
      "capitulo": 2,
      "texto": "Averigua quién salió del salón mientras sonaba el piano.",
      "cuando": {
        "tipo": "tiene",
        "ids": [
          "P18"
        ]
      }
    },
    {
      "id": "O2-3",
      "capitulo": 2,
      "texto": "Anota lo que cada uno dijo que hizo.",
      "cuando": {
        "tipo": "tiene",
        "ids": [
          "D01",
          "D04",
          "D05",
          "D06",
          "D11"
        ]
      }
    },
    {
      "id": "O3-1",
      "capitulo": 3,
      "texto": "Revisa el cuarto de servicio, el baño de visitas y la bodega.",
      "cuando": {
        "tipo": "tiene",
        "ids": [
          "REG-01",
          "REG-02",
          "REG-03"
        ]
      }
    },
    {
      "id": "O3-2",
      "capitulo": 3,
      "texto": "Enfrenta a alguien con una prueba.",
      "cuando": {
        "tipo": "algun-careo"
      }
    },
    {
      "id": "O3-3",
      "capitulo": 3,
      "texto": "Resuelve tres preguntas de la libreta.",
      "cuando": {
        "tipo": "deducciones",
        "minimo": 3
      }
    },
    {
      "id": "O4-1",
      "capitulo": 4,
      "texto": "Resuelve seis preguntas de la libreta.",
      "cuando": {
        "tipo": "deducciones",
        "minimo": 6
      }
    },
    {
      "id": "O4-2",
      "capitulo": 4,
      "texto": "Cuando estés listo, presenta tu acusación.",
      "cuando": {
        "tipo": "acusacion"
      }
    }
  ],
  "bandeja": {
    "preguntas": {
      "X1": [
        "P03",
        "P07",
        "P10",
        "P02",
        "P04",
        "P08"
      ],
      "X2": [
        "P04",
        "P08",
        "P03",
        "P10",
        "P21",
        "P18"
      ],
      "X3": [
        "P18",
        "P20",
        "P21",
        "P19",
        "P22",
        "P04"
      ],
      "X4": [
        "P22",
        "D15",
        "P18",
        "D14",
        "P20",
        "D01"
      ],
      "X5": [
        "D13",
        "P15",
        "P16",
        "P11",
        "D02",
        "P01"
      ],
      "X6": [
        "P11",
        "P16",
        "P15",
        "P01",
        "P12",
        "P17"
      ],
      "X7": [
        "P02",
        "P08",
        "P10",
        "P03",
        "P01",
        "P11"
      ],
      "X8": [
        "P05",
        "P12",
        "P17",
        "P01",
        "P23",
        "P06"
      ],
      "X9": [
        "P06",
        "P09",
        "P13",
        "P05",
        "P12",
        "P14"
      ]
    },
    "pasos": {
      "1": [
        "P01",
        "X7",
        "X1",
        "P02",
        "P10",
        "X2"
      ],
      "2": [
        "X6",
        "X9",
        "P14",
        "X7",
        "P16",
        "P13"
      ],
      "3": {
        "declaraciones": [
          "D01",
          "D07",
          "D08",
          "D09",
          "D10",
          "D11"
        ],
        "pistas": [
          "P05",
          "P12",
          "P13",
          "P14",
          "P19",
          "P20"
        ]
      },
      "4": [
        "P01",
        "X8",
        "X1",
        "P12",
        "P05",
        "X6"
      ],
      "5": [
        "X3",
        "X5",
        "X6",
        "X4",
        "X2",
        "P15"
      ]
    }
  },
  "textos": {
    "pestanas": [
      "Pistas",
      "Testimonios",
      "Libreta",
      "Plano"
    ],
    "confrontar": "Mostrar una prueba",
    "confianza": {
      "cerrado": "No quiere seguir hablando.",
      "cauto": "Mide lo que dice.",
      "abierto": "Parece dispuesto a hablar."
    },
    "ajustaGenero": [
      "abierto"
    ],
    "capituloBloqueado": "Quedan cosas por ver o por preguntar.",
    "planoNota": {
      "texto": "El piano está en el salón. Ver notas de acústica.",
      "tras": "CAR-03"
    }
  },
  "desenlace": {
    "exito": [
      "Mondragón no levantó la voz. Fue poniendo sobre el escritorio, uno al lado del otro, el platillo, la libreta del teléfono, la carta y el frasco.",
      "«Anoche, doctora, usted no tenía que estar aquí cuando él muriera. Necesitaba ocho minutos a las ocho y que don Augusto fuera fiel a sus costumbres. Subiría a las diez, moriría en su cama y por la mañana usted firmaría que fue el corazón, antes de que el doctor Ocampo le viera las uñas.»",
      "Hizo una pausa para mirar el pañuelo.",
      "«No le bastaba una toma cualquiera. Llevaba cinco días cargándole el corazón a la vista de todos, en su propia libreta, y anoche puso encima lo que no anotó.»",
      "«Pero se sintió mal y no subió. Abrió una puerta. Una muchacha entró a leer lo que no debía y dejó caer esto. Su abogado vio las dos cosas y no los dejó moverlo. Usted pensó en todo lo que él haría. No contó con lo que harían los demás.»",
      "Isabel escuchó hasta el final con las manos en el regazo.",
      "«Me dio siete semanas», dijo. «Veinte años y me dio siete semanas, como a una cocinera a la que pescan robando. Cada jueves me preguntaba, muerto de la risa, cómo iba mi mudanza.» Miró a Mondragón. «Anote que yo quería que fuera suave. Anote que anoche no me alcanzó el tiempo para que fuera suave.»"
    ],
    "epilogo": {
      "titulo": "Epílogo · Ocho de la mañana",
      "parrafos": [
        "El doctor Ocampo llegó puntual y encontró el café molido. Miró las uñas del muerto, preguntó desde cuándo y pidió la cápsula de la cigarrera. En la tarde el laboratorio confirmó arsénico. Marulanda dejó escrito en su informe que no hubo una intoxicación aguda desde cero. Fueron cinco días de digitalina acumulada, desde el jueves 11, sobre un corazón sensibilizado y descompensado por semanas de arsénico, y al final una dosis concentrada que ese corazón ya no podía resistir.",
        "El lunes siguiente hubo fila en el dispensario desde las cinco. Nadie les había avisado. Mondragón, que pasaba camino de Manizales, hizo detener el automóvil, la miró un momento y le pidió al chofer que siguiera."
      ]
    },
    "fracaso": {
      "parrafos": [
        "Mondragón cerró la libreta. «Tengo sospechas y me faltan pruebas. Con sospechas no se lleva a nadie ante un juez, y yo no voy a ser el primero.»"
      ],
      "titulo": "Caso no probado.",
      "botones": [
        "Volver a mis notas y pistas",
        "Intentar otra reconstrucción"
      ]
    }
  },
  "personas": [
    {
      "id": "augusto",
      "nombre": "Augusto Villanueva Leal",
      "edad": 62,
      "ficha": "Cafetero. Dueño de Villa Cipreses",
      "genero": "m"
    },
    {
      "id": "beatriz",
      "nombre": "Beatriz Villanueva",
      "edad": 27,
      "ficha": "Sobrina. Vive en Manizales y viene los domingos",
      "genero": "f"
    },
    {
      "id": "lorenzo",
      "nombre": "Lorenzo Gaviria",
      "edad": 55,
      "ficha": "Socio en la trilladora desde hace veinte años",
      "genero": "m"
    },
    {
      "id": "isabel",
      "nombre": "Isabel Montoya",
      "edad": 44,
      "ficha": "Médica de cabecera. Dirige el dispensario de la vereda",
      "genero": "f"
    },
    {
      "id": "rodrigo",
      "nombre": "Rodrigo Salcedo",
      "edad": 50,
      "ficha": "Abogado de la familia",
      "genero": "m"
    },
    {
      "id": "carmen",
      "nombre": "Carmen Vélez",
      "edad": 27,
      "ficha": "Pianista. Amiga de Beatriz desde los siete años",
      "genero": "f"
    },
    {
      "id": "clodomiro",
      "nombre": "Clodomiro Pérez",
      "edad": 68,
      "ficha": "Mayordomo desde hace treinta y un años",
      "genero": "m"
    },
    {
      "id": "marulanda",
      "nombre": "Doctor Marulanda",
      "edad": null,
      "ficha": "Médico legista",
      "genero": "m"
    }
  ],
  "acustica": [
    {
      "lugar": "Biblioteca con P2 abierta",
      "sonido": "Clarísimo"
    },
    {
      "lugar": "Biblioteca con P2 cerrada",
      "sonido": "Apenas un rumor"
    },
    {
      "lugar": "Baño de visitas y corredor",
      "sonido": "Apagado"
    }
  ]
};
