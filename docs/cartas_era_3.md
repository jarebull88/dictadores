# Cartas · Era 3: El Culto

<!-- Generado por tools/exportar_docs.js a partir de src/datos.js. No lo edites a mano: cambia los datos y ejecuta «npm run docs». -->

Duración: entre 8 y 10 cartas. 29 cartas. Los efectos están en la escala pequeña de los datos; el juego los multiplica por Pueblo ×2.2, Ejército ×3.5, Élite ×2.7, Potencias ×2.5 y, en esta era, por 1.7.

### 1. La Constitución

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** sorteo con peso 14; a partir del año 2 de la era.

**Carta:** «Ya está lista la nueva Constitución que encargó. Dice que el Partido lo dirige todo. Falta que el Pueblo la vote.»

- **A. Espero mínimo un 97 % de entusiasmo** Élite +5 · Pueblo −2
- **B. ¿Para qué votar si ya está escrita?** Ejército +2 · Élite +1 · Pueblo −4

### 2. El mercado del bloque

**Personaje:** Embajador del bloque oriental  
**Condición:** sorteo con peso 14.

**Carta:** «Le invitamos a nuestro mercado común. Azúcar a cambio de petróleo, a precio de amigo.»

- **A. Todo el azúcar es para ustedes** Potencias +6 · Élite −2
- **B. Venderemos también a otros países** Potencias +2 · Pueblo +2 · Bandera: `mercado_diversificado`

### 3. La vaca del récord

**Personaje:** Ministro de Trabajo  
**Condición:** sorteo con peso 14; exige `vaca_plan`.

**Carta:** «¡Hay una vaca del programa que da más leche que ninguna en el mundo! Los del libro de récords podrían certificarlo.»

- **A. Que vengan los del libro de récords** Élite +4 · Potencias +2 · Bandera: `vaca_record`
- **B. Callen que se nos sala la vaca** Pueblo +2 · Élite −2

### 4. Los médicos

**Personaje:** Ministro de Economía  
**Condición:** sorteo con peso 14.

**Carta:** «Podríamos alquilar nuestros médicos a otros países. Ellos ponen los dólares y nosotros la solidaridad.»

- **A. Serán héroes con un 10% de sueldo** Potencias +4 · Élite +2 · Pueblo −3
- **B. Primero que curen a los nuestros** Pueblo +3 · Potencias −3

### 5. Elecciones controladas

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** sorteo con peso 14; exige `elecciones_prometidas`.

**Carta:** «Se acercan las elecciones que prometimos. Para la comodidad del votante proponemos una lista única.»

- **A. Una sola casilla y bien grande** Élite +5 · Pueblo −3
- **B. Abran las listas a la oposición** Pueblo +5 · Élite −6

### 6. Una carta con firmas

**Personaje:** Ministra de Cultura  
**Condición:** sorteo con peso 0; exige alguna de `exiliados_vocales`, `critica_abierta`, `campos_trabajo`.

**Carta:** «Un grupo de intelectuales firmó una carta reclamando los derechos que usted mismo prometió.»

- **A. Abran un diálogo con los firmantes** Pueblo +6 · Ejército −4 · Élite −3
- **B. Prohíban la carta y a sus autores** Pueblo −6 · Ejército +5 · Élite +3

### 7. Las vallas

**Personaje:** Ministra de Cultura  
**Condición:** sorteo con peso 0.

**Carta:** «Queremos poner sus frases épicas en vallas por todo el país, pero no hay pintura para todo.»

- **A. Si faltan frases que me avisen** Élite +4 · Pueblo −4
- **B. Que la pintura vaya a las escuelas** Pueblo +4 · Élite −4

### 8. La autocrítica del poeta

**Personaje:** Ministro del Interior  
**Condición:** sorteo con peso 10.

**Carta:** «Hemos detenido a un poeta premiado por sus versos contra el gobierno. Ahora quiere retractarse en público.»

- **A. La autocrítica siempre es saludable** Élite +3 · Ejército +2 · Pueblo −2 · Potencias −2
- **B. Suéltenlo que la poesía no muerde** Pueblo +3 · Élite −3

### 9. La guerra lejana

**Personaje:** Ministro de las Fuerzas Armadas  
**Condición:** sorteo con peso 10.

**Carta:** «Hermanito, nos piden soldados para una guerra de liberación al otro lado del mar. Los muchachos están listos.»

- **A. Mandemos todos los que hagan falta** Ejército +6 · Potencias +2 · Pueblo −4
- **B. Pocos y que no salga en la prensa** Ejército −3 · Pueblo +1 · Potencias −1

### 10. Diez mil en una embajada

**Personaje:** Ministro del Interior  
**Condición:** sorteo con peso 10; a partir del año 4 de la era.

**Carta:** «Diez mil personas se han metido en una embajada para irse del país. ¿Les abrimos el puerto?»

- **A. Ábranlo y que se lleven a los presos** Pueblo +3 · Potencias −3 · Crisis −2
- **B. De aquí no sale ni un barco** Ejército +4 · Pueblo −4 · Crisis +1

### 11. El diálogo con el exilio

**Personaje:** Ministro de Comercio  
**Condición:** sorteo con peso 10.

**Carta:** «Los exiliados quieren volver de visita a ver a sus familias, cargados de regalos y de dólares.»

- **A. Mis gusanos ahora son mariposas** Pueblo +4 · Potencias +2 · Élite −3
- **B. Los traidores no tienen familia** Élite +4 · Pueblo −4

### 12. El boicot

**Personaje:** Embajador del bloque oriental  
**Condición:** sorteo con peso 10; a partir del año 5 de la era.

**Carta:** «Boicotearemos las olimpiadas que organiza el enemigo. Esperamos que sus atletas tampoco vayan.»

- **A. El mejor deporte es la lealtad** Potencias +4 · Pueblo −3
- **B. No les robaré el sueño a mis atletas** Pueblo +3 · Potencias −4

### 13. El discurso

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** sorteo con peso 0.

**Carta:** «Hoy le toca dar el discurso del aniversario. La televisión pregunta cuántas horas le reserva.»

- **A. Hablaré hasta que amanezca** Élite +4 · Pueblo −3
- **B. Diez minutos y que empiece la fiesta** Pueblo +3 · Élite −4

### 14. El plan quinquenal

**Personaje:** Ministro de Economía  
**Condición:** sorteo con peso 0.

**Carta:** «Proponemos un plan quinquenal con metas para cada fábrica, granja y tienda del país.»

- **A. Que el éxito quede por escrito** Élite +5 · Pueblo −4 · Crisis +2
- **B. Que el mercado fije los precios** Pueblo +4 · Élite −4

### 15. La modestia sospechosa

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** sorteo con peso 14; exige `modestia_aparente`.

**Carta:** «Sin su retrato las paredes se ven tristes. Proponemos colgarlo en escuelas, oficinas, hospitales y bodegas.»

- **A. Que me vean hasta en la sopa** Élite +5 · Pueblo −2
- **B. Mi cara no hace falta en la pared** Pueblo +3 · Élite −4

### 16. El desfile del año

**Personaje:** Ministro de las Fuerzas Armadas  
**Condición:** sorteo con peso 14; exige `desfile_militar`.

**Carta:** «Hermanito, el desfile del año pasado se quedó pequeño. Este año quiero aviones, tanques y fuegos artificiales.»

- **A. Y que los aviones escriban mi nombre** Ejército +6 · Pueblo −4 · Crisis +2
- **B. Ese dinero mejor para las escuelas** Pueblo +4 · Ejército −5

### 17. El jefe insaciable

**Personaje:** Ministro del Interior  
**Condición:** sorteo con peso 14; exige `jefe_poderoso`.

**Carta:** «Para vigilar bien a los que vigilan necesito un batallón, una cárcel propia y un presupuesto secreto.»

- **A. Tendrás batallón, cárcel y fondos** Ejército +6 · Élite −3 · Bandera: `estado_policial`
- **B. Que se apañen con lo que hay** Élite +3 · Ejército −4

**Consecuencia futura de `estado_policial`:** El batallón del Interior pide más sueldos y más cárceles.

### 18. Las aulas vacías

**Personaje:** Ministra de Educación  
**Condición:** sorteo con peso 14; exige `estudiantes_reprimidos`.

**Carta:** «Hay profesores que enseñan la historia del país sin nombrarle ni una vez. Proponemos reescribir los libros.»

- **A. Enseñen que la historia me absolverá** Élite +4 · Pueblo −2
- **B. Los profesores saben más que yo** Pueblo +3 · Élite −3

### 19. Los titulares

**Personaje:** Ministra de Cultura  
**Condición:** sorteo con peso 14; exige `periodista_oficial`.

**Carta:** «Ayer el periódico solo le dedicó tres páginas. Proponemos que desde mañana sean seis.»

- **A. Que el horóscopo también hable de mí** Élite +4 · Pueblo −2
- **B. Con tres páginas es suficiente** Pueblo +3 · Élite −3

### 20. Los presos en la agenda

**Personaje:** Embajador de la potencia del norte  
**Condición:** sorteo con peso 14; exige `criticos_detenidos`.

**Carta:** «Tenemos una lista de presos políticos. Si los libera, nuestro país aliviará el embargo.»

- **A. Liberaré a algunos por mi cumpleaños** Potencias +5 · Ejército −3
- **B. ¿Qué presos? Revisen esa lista** Ejército +3 · Potencias −4

### 21. El mercado mayor

**Personaje:** Ministro de Comercio  
**Condición:** sorteo con peso 14; exige `mercado_paralelo`.

**Carta:** «El mercado negro vende más que las tiendas del Estado. Proponemos legalizarlo y cobrarle impuestos.»

- **A. Que vendan y que el Estado cobre** Pueblo +4 · Élite −2 · Crisis −1
- **B. Aquí solo vende el Estado** Élite +3 · Pueblo −4

### 22. El documental

**Personaje:** Ministra de Cultura  
**Condición:** sorteo con peso 10.

**Carta:** «Hemos hecho un documental de la Revolución, pero se le ve algo rellenito en la sierra. Proponemos repetir esas escenas con un actor.»

- **A. Repitan con un actor con abdominales** Élite +3 · Pueblo −1
- **B. La hamaca fue mi trinchera** Pueblo +3 · Élite −2

### 23. La sucesión

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** sorteo con peso 8.

**Carta:** «Algún día, dentro de muchos años, la Revolución necesitará a alguien que siga su obra. ¿Ha pensado en quién?»

- **A. Designo sucesor a mi hermano** Élite −3 · Ejército +4 · Bandera: `sucesor_designado`
- **B. Cuando me muera ya lo decidiré** Élite −2 · Crisis +3

**Consecuencia futura de `sucesor_designado`:** El sucesor empieza a hacerse notar.

### 24. El beso fraterno

**Personaje:** Embajador del bloque oriental  
**Condición:** sorteo con peso 8.

**Carta:** «Como manda la tradición, nuestro máximo dirigente desea besarle en los labios ante las cámaras.»

- **A. Acepto el beso por la Revolución** Potencias +5 · Pueblo −1
- **B. Apretón de manos que hace calor** Pueblo +2 · Potencias −3

### 25. El viaje oficial

**Personaje:** Embajador de la potencia del norte  
**Condición:** sorteo con peso 0.

**Carta:** «Nuestro presidente le invita dos semanas, con cenas, desfiles y un acuerdo comercial ya preparado.»

- **A. Encantado, llevaré los puros** Potencias +6
- **B. Imposible, tengo mucho que dirigir** Potencias −5

### 26. El exiliado arrepentido

**Personaje:** Ministro del Interior  
**Condición:** ancla de los años 2 a 4 de su era.

**Carta:** «Un exiliado arrepentido dice que preparan algo contra nuestros aviones. Pide dinero por los detalles.»

- **A. Páguenle lo que pida** Ejército +3 · Élite −3 · Bandera: `avion_evitado` · Encola: `nota_avion_evitado` en 1 años
- **B. Será otro estafador** Élite +3 · Ejército −3

### 27. El atentado

**Personaje:** Ministro del Interior  
**Condición:** ancla de los años 5 a 7 de su era.

**Carta:** «Los terroristas del exilio han volado uno de nuestros aviones con setenta y tres pasajeros.»

- **A. Un funeral que los haga temblar** Pueblo +4 · Élite +2 · Encola: `los_que_celebran` en 1 a 2 años
- **B. Llenaremos el exilio de espías** Ejército +4 · Potencias −3 · Bandera: `atentado_investigado`

**Consecuencia futura de `atentado_investigado`:** Tus agentes en el exilio corren peligro.

### 28. Los que celebran

**Personaje:** Ministro del Interior  
**Condición:** carta de cola: solo sale si una decisión anterior la encola.

**Carta:** «Hay opositores que brindaron por el atentado del avión. Proponemos detenerlos esta misma noche.»

- **A. Que sigan la fiesta en un calabozo** Ejército +4 · Pueblo −5 · Bandera: `oposicion_culpada`
- **B. Que los vecinos les den la respuesta** Élite +3 · Pueblo −4

**Consecuencia futura de `oposicion_culpada`:** La oposición recuerda al acusado injusto.

### 29. La investigación

**Personaje:** Ministro del Interior  
**Condición:** carta de cola: solo sale si una decisión anterior la encola.

**Carta:** «Los acusados del atentado lo niegan todo. A uno de ellos lo enterraron hace dos años.»

- **A. Que confiese también el difunto** Ejército +5 · Pueblo −5
- **B. Suéltenlos sin pedirles perdón** Ejército −5 · Pueblo +5
