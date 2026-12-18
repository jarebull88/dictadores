# Cartas · Era 4: La Supervivencia

<!-- Generado por tools/exportar_docs.js a partir de src/datos.js. No lo edites a mano: cambia los datos y ejecuta «npm run docs». -->

Duración: entre 8 y 10 cartas. 37 cartas. Los efectos están en la escala pequeña de los datos; el juego los multiplica por Pueblo ×2.2, Ejército ×3.5, Élite ×2.7, Potencias ×2.5 y, en esta era, por 1.4.

### 1. Últimas palabras

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** carta de cola: solo sale si una decisión anterior la encola.

**Carta:** «Los médicos dicen que es el final. El país entero espera sus últimas palabras.»

- **A. No me iré nunca del todo**  · Bandera: `ultimas_eterno`
- **B. Es solo un apagón y volveré**  · Bandera: `ultimas_apagon`

### 2. La tribuna

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** carta de cola: solo sale si una decisión anterior la encola.

**Carta:** «Las marchas por el niño gastan zapatos y gasolina. Proponemos una tribuna frente a la embajada del norte para gritar sin moverse.»

- **A. Una tribuna para gritar siempre** Élite +4 · Pueblo −4 · Encola: `el_regreso` en 1 a 2 años
- **B. Quizás toca que se trabaje un poco** Pueblo +4 · Élite −4 · Encola: `el_regreso` en 1 a 2 años

### 3. El regreso

**Personaje:** Embajador de la potencia del norte  
**Condición:** carta de cola: solo sale si una decisión anterior la encola.

**Carta:** «Nuestro país devolverá al niño a su padre. Esperamos que no lo convierta en un trofeo.»

- **A. Algo sencillo: un millón en la plaza** Élite +4 · Pueblo −3
- **B. Lo recibirá su padre y nadie más** Pueblo +3 · Élite −4

### 4. El acreedor pide favores

**Personaje:** Ministro de Economía  
**Condición:** sorteo con peso 14; exige alguna de `deuda_externa`, `compensaciones`.

**Carta:** «Los acreedores nos perdonan los intereses de la deuda si votamos con ellos en los foros internacionales.»

- **A. Mi delegado levantará las dos manos** Potencias +5 · Élite −2 · Crisis −2
- **B. Esa deuda no se paga y punto** Potencias −6 · Pueblo +2 · Élite +2 · Crisis +1

### 5. El mausoleo

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** sorteo con peso 8.

**Carta:** «Pensando en la posteridad, el Partido propone que su descanso eterno sea una roca enorme con su nombre.»

- **A. Seré una piedra eterna** Élite +4 · Pueblo −4 · Crisis +2 · Bandera: `mausoleo_construido`
- **B. Entiérrenme como viví: con humildad** Pueblo +2 · Élite −3 · Crisis −1

**Consecuencia futura de `mausoleo_construido`:** La roca eterna espera a su inquilino.

### 6. Los rumores de bombas

**Personaje:** Ministro del Interior  
**Condición:** ancla de los años 2 a 4 de su era.

**Carta:** «Hay rumores de bombas en los hoteles de turistas. Nuestros agentes necesitan refuerzos para evitarlo.»

- **A. Denles lo que necesiten** Ejército +4 · Pueblo −3 · Bandera: `hoteles_evitado` · Encola: `nota_hoteles_evitado` en 1 años
- **B. No hay dinero para tantos espías** Pueblo +3 · Ejército −4

### 7. El delfín impaciente

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** sorteo con peso 14; exige `sucesor_designado`.

**Carta:** «Su hermano ya se sienta en su sillón cuando usted no está. Dice que solo se lo está calentando.»

- **A. Mi sillón ya está bastante caliente** Élite +3 · Ejército −4 · Crisis +1
- **B. Que se vaya acostumbrando** Ejército +4 · Élite −3

### 8. Los inocentes

**Personaje:** Embajador de la potencia del norte  
**Condición:** sorteo con peso 0; exige `oposicion_culpada`.

**Carta:** «Tenemos pruebas de que la oposición de dentro no tuvo nada que ver con lo del avión. Pedimos que se libere a los presos.»

- **A. Si los quieres, te los llevas** Potencias +5 · Ejército −4
- **B. Pruebas fabricadas por su espionaje** Potencias −5 · Ejército +4 · Pueblo −3

### 9. Las bombas de los hoteles

**Personaje:** Ministro del Interior  
**Condición:** ancla de los años 5 a 7 de su era.

**Carta:** «Han estallado bombas en tres hoteles. El detenido dice que le pagaban desde el exilio.»

- **A. Que los turistas no se enteren** Ejército +3 · Potencias +3 · Pueblo −2
- **B. Juicio para que lo vea el mundo** Potencias −5 · Élite +3 · Crisis +1

### 10. Los militares empresarios

**Personaje:** Ministro de las Fuerzas Armadas  
**Condición:** sorteo con peso 14.

**Carta:** «Hermanito, mis generales ya saben mandar. Ahora quieren aprender de hoteles, tiendas y divisas.»

- **A. Que cada general tenga su hotel** Ejército +6 · Élite −4 · Pueblo −1
- **B. Los negocios son cosa de ministros** Élite +4 · Ejército −4

### 11. El batallón

**Personaje:** Ministro del Interior  
**Condición:** sorteo con peso 0; exige `estado_policial`.

**Carta:** «El batallón especial ya ha llenado las cárceles. Pedimos más celdas y más sueldo para seguir así.»

- **A. Más celdas y más sueldo** Ejército +6 · Pueblo −4
- **B. Que el Partido mande a sus brigadas** Élite +5 · Ejército −4 · Pueblo −2

### 12. La salud

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** ancla de los años 1 a 3 de su era.

**Carta:** «La radio del exilio lo ha dado por muerto otra vez. En el Consejo ya hay quien ensaya el pésame.»

- **A. Que me pasen la lista de llorones** Ejército +4 · Élite −4
- **B. Que me graben corriendo en chándal** Pueblo +2 · Élite +2 · Crisis −1

### 13. El plebiscito

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** sorteo con peso 10.

**Carta:** «Unos opositores han juntado once mil firmas para pedir elecciones libres. Por desgracia la Constitución lo permite.»

- **A. OK, guarden esas firmas en un cajón** Élite +1 · Pueblo −1 · Potencias −1
- **B. Que el 99 % firme lo contrario** Élite +4 · Pueblo −4

### 14. El escrutinio

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** carta de cola: solo sale si una decisión anterior la encola.

**Carta:** «Ha ganado el «Sí» a las elecciones libres, pero el resultado aún no es oficial.»

- **A. Elecciones con un solo candidato** Pueblo +3 · Élite +2 · Crisis +2 · Bandera: `derrota_aceptada`
- **B. Cuenten hasta que gane el No** Pueblo −8 · Ejército +5 · Élite +3 · Bandera: `recuento`

### 15. El aliado se hunde

**Personaje:** Embajador del bloque oriental  
**Condición:** sorteo con peso 10.

**Carta:** «Nuestro país se disuelve. Le dejo el último barril de petróleo y mi abrigo de piel.»

- **A. Lo llamaremos... «período especial»** Potencias −6 · Pueblo −5 · Élite +3 · Crisis +2
- **B. Ya me buscaré un amigo con dólares** Potencias +5 · Élite −4

### 16. El aliado se hunde

**Personaje:** Embajador del bloque oriental  
**Condición:** sorteo con peso 10; exige `mercado_diversificado`.

**Carta:** «Nuestro país se disuelve. Le dejo el último barril de petróleo y mi abrigo de piel.»

- **A. Lo llamaremos... «período especial»** Potencias −3 · Pueblo −2 · Élite +2 · Crisis +1
- **B. Ya me buscaré un amigo con dólares** Potencias +3 · Élite −2

### 17. Las memorias

**Personaje:** Ministra de Cultura  
**Condición:** sorteo con peso 10.

**Carta:** «Un periodista extranjero quiere publicar sus memorias. Asegura que con cien horas de entrevista le basta.»

- **A. El mundo merece conocerme** Potencias +3 · Pueblo +1 · Élite −2
- **B. Mi vida ya está en los libros** Élite +3 · Potencias −2

### 18. Los Juegos

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** sorteo con peso 10; a partir del año 2 de la era.

**Carta:** «Hay hambre y apagones, pero unos Juegos bien organizados le dirán al mundo que aquí todo va de maravilla.»

- **A. Las medallas alimentarán al Pueblo** Élite +4 · Potencias +2 · Pueblo −4
- **B. Con ese gasto comemos un año** Pueblo +4 · Élite −3 · Potencias −1

### 19. La visita del Papa

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** sorteo con peso 10; a partir del año 3 de la era.

**Carta:** «El Papa pide dar una misa en la plaza. Nos vendría bien un amigo de su tamaño ahora que estamos solos.»

- **A. Dios también cabe en la Revolución** Pueblo +4 · Élite −3
- **B. En la plaza solo predico yo** Élite +3 · Potencias −3

### 20. La central del hijo

**Personaje:** Ministro de Economía  
**Condición:** sorteo con peso 10.

**Carta:** «La central nuclear que dirige su hijo mayor se ha quedado a medias. Sin un aliado no hay con qué acabarla.»

- **A. Destitúyanlo: el fracaso es suyo** Pueblo +2 · Élite −3 · Crisis −1
- **B. Que le den otro juguete al niño** Élite +3 · Pueblo −3

### 21. Los setenta y cinco

**Personaje:** Ministro del Interior  
**Condición:** sorteo con peso 10; a partir del año 4 de la era.

**Carta:** «El mundo está pendiente de la guerra de Iraq. Es un buen momento para detener opositores.»

- **A. Aprovechemos que nadie mira** Ejército +5 · Pueblo −3 · Potencias −2
- **B. Ya los detendremos otro día** Pueblo +2 · Potencias +2 · Ejército −4

### 22. El amigo del sur

**Personaje:** Ministro de Comercio  
**Condición:** sorteo con peso 10; a partir del año 4 de la era.

**Carta:** «Un coronel del sur quiere hacer en su país lo mismo que usted. Si le ayudamos nos pagará en petróleo.»

- **A. Le daré asesores y algunos pro tips** Potencias +5 · Ejército +2 · Pueblo −1
- **B. Que aprenda solo como aprendí yo** Potencias −4 · Ejército −1

### 23. La revolución energética

**Personaje:** Ministro de Economía  
**Condición:** sorteo con peso 10; a partir del año 5 de la era.

**Carta:** «Hemos comprado bombillas para ahorrar luz y ollas eléctricas para cada casa. Falta decidir si se regalan.»

- **A. Regálenlas y haré arroz en la TV** Pueblo +4 · Élite −2
- **B. Que las paguen a plazos** Élite +3 · Pueblo −2

### 24. El niño de la balsa

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** sorteo con peso 10; a partir del año 4 de la era.

**Carta:** «Un niño llegó en balsa al norte y su padre lo reclama. Es la causa que llevamos años esperando.»

- **A. Que todo el país marche por el niño** Élite +4 · Pueblo −3 · Encola: `la_tribuna` en 1 a 2 años
- **B. Un niño no es una bandera** Pueblo +3 · Élite −4 · Encola: `el_regreso` en 2 a 3 años

### 25. Las vacas del Estado

**Personaje:** Ministro del Interior  
**Condición:** sorteo con peso 10.

**Carta:** «Cada semana están desapareciendo más vacas. Los campesinos juran que se tiran solas a la vía del tren. Proponemos endurecer las penas.»

- **A. Más años por vaca que por persona** Ejército +4 · Pueblo −4
- **B. Pongan un psicólogo para las vacas** Pueblo +4 · Ejército −3

### 26. El hijo

**Personaje:** Ministro de Comercio  
**Condición:** sorteo con peso 0.

**Carta:** «Su hijo menor quiere dirigir el puerto. Dice que entiende de barcos porque tiene tres yates.»

- **A. Dénselo, lleva el mar en la sangre** Élite +5 · Pueblo −4
- **B. Que lo dirija alguien con méritos** Élite −3 · Crisis −1

### 27. La cuenta en el extranjero

**Personaje:** Ministro de Economía  
**Condición:** sorteo con peso 10.

**Carta:** «Una revista extranjera dice que es usted de los más ricos del mundo.»

- **A. Dimito si encuentran un dólar** Pueblo +4 · Élite −3
- **B. Calumnias pagadas por el imperio** Élite +3 · Potencias −3 · Pueblo −1

### 28. La memoria

**Personaje:** Ministra de Educación  
**Condición:** sorteo con peso 10; exige `mota_juzgado`.

**Carta:** «Los nietos de Motos quieren que los libros de historia hablen de su abuelo.»

- **A. Fue un héroe aunque se desviara** Pueblo +4 · Élite −3
- **B. Los traidores no tienen capítulo** Élite +3 · Pueblo −3

### 29. La revuelta

**Personaje:** Ministro del Interior  
**Condición:** sorteo con peso 10.

**Carta:** «Hay una protesta en el paseo marítimo. Nuestros policías vestidos de civil ya están repartiendo palos con discreción.»

- **A. Que entren los tanques si hace falta** Ejército +6 · Pueblo −6 · Potencias −2
- **B. Hablaré cuando ya esté todo calmado** Pueblo +3 · Élite +2 · Ejército −2

### 30. El concierto

**Personaje:** Ministra de Cultura  
**Condición:** sorteo con peso 10.

**Carta:** «Una banda de rock extranjera quiere tocar en el estadio. Hace treinta años escuchar sus discos era delito.»

- **A. Iré a verlos en primera fila** Pueblo +4 · Potencias +2 · Élite −2
- **B. El rock sigue siendo sospechoso** Élite +3 · Pueblo −3

### 31. Las estatuas caen

**Personaje:** Ministro del Interior  
**Condición:** sorteo con peso 10.

**Carta:** «En la televisión extranjera derriban estatuas de dirigentes como usted. El Pueblo lo está viendo.»

- **A. Pongan dibujos animados a esa hora** Élite +3 · Pueblo −2
- **B. Menos mal que nunca quise estatuas** Pueblo +3 · Élite −2

### 32. La sequía

**Personaje:** Ministro de Trabajo  
**Condición:** sorteo con peso 0.

**Carta:** «La sequía arruinó la cosecha. El campo pasa hambre y los almacenes del Ejército están llenos.»

- **A. Que los soldados repartan el arroz** Pueblo +6 · Ejército −6
- **B. Ese grano es para defender la patria** Ejército +6 · Pueblo −5

### 33. Los turistas

**Personaje:** Ministro de Comercio  
**Condición:** sorteo con peso 10.

**Carta:** «Sin un aliado no entran divisas. Podemos llenar las playas de turistas o dejar que los gusanos manden dólares.»

- **A. Que los turistas gocen el socialismo** Potencias +5 · Élite +3 · Pueblo −4
- **B. Que mantengan a sus abuelas y a mí** Pueblo +4 · Potencias +3 · Élite −4

### 34. Los cinco

**Personaje:** Embajador de la potencia del norte  
**Condición:** sorteo con peso 14; exige `atentado_investigado`.

**Carta:** «Hemos detenido a cinco agentes suyos infiltrados en nuestro país. Los juzgaremos como espías.»

- **A. Volverán: eso se lo aseguro** Élite +4 · Potencias −4
- **B. Hablemos de un canje discreto** Potencias +4 · Élite −2

### 35. La vaca clonada

**Personaje:** Ministro de Economía  
**Condición:** sorteo con peso 14; exige `vaca_record`.

**Carta:** «La vaca del récord ha muerto, pero los científicos guardaron sus células. Podrían clonarla.»

- **A. ¡Bien! Yo mismo haré la clonación** Pueblo +3 · Élite −2 · Bandera: `vaca_mutante` · Encola: `nota_vaca_mutante` en 1 años
- **B. Háganle una estatua y DEP** Élite −2

### 36. El general héroe

**Personaje:** Ministro del Interior  
**Condición:** ancla de los años 1 a 3 de su era.

**Carta:** «El general más condecorado del país está preso por narcotráfico. Si habla, contará quién le dio permiso.»

- **A. Juicio en directo con final feliz** Ejército −6 · Élite +3 · Pueblo −2
- **B. Que se retire a pescar muy callado** Ejército +5 · Élite −2 · Crisis +1

### 37. El parte médico

**Personaje:** Vicepresidente del Consejo de Ministros  
**Condición:** ancla de los años 5 a 8 de su era.

**Carta:** «Los médicos le ordenan reposo absoluto. Alguien tendrá que firmar por usted mientras se recupera.»

- **A. Un Comandante firma hasta dormido** Élite −4 · Crisis +2
- **B. Que firme mi hermano de momento** Ejército +4 · Élite −2 · Bandera: `sucesor_designado`

**Consecuencia futura de `sucesor_designado`:** El sucesor empieza a hacerse notar.
