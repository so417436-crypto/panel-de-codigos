--
-- PostgreSQL database dump
--

\restrict GaOdKQmmD8glf9yfSDAhGfCNl2KbsvBFArEPhBGPhcXd1udKo6sT45hHur6WRHI

-- Dumped from database version 19.0 (Postgres.app)
-- Dumped by pg_dump version 19.0 (Postgres.app)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: actividades; Type: TABLE; Schema: public; Owner: santiagoamador
--

CREATE TABLE public.actividades (
    id_actividad integer NOT NULL,
    nombre character varying(150) NOT NULL,
    descripcion text,
    categoria character varying(100),
    duracion_minutos integer,
    estado boolean DEFAULT true
);


ALTER TABLE public.actividades OWNER TO santiagoamador;

--
-- Name: actividades_id_actividad_seq; Type: SEQUENCE; Schema: public; Owner: santiagoamador
--

ALTER TABLE public.actividades ALTER COLUMN id_actividad ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.actividades_id_actividad_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: actividades_usuario; Type: TABLE; Schema: public; Owner: santiagoamador
--

CREATE TABLE public.actividades_usuario (
    id_registro integer NOT NULL,
    id_usuario integer NOT NULL,
    id_actividad integer NOT NULL,
    fecha_realizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    estado character varying(30) DEFAULT 'completada'::character varying
);


ALTER TABLE public.actividades_usuario OWNER TO santiagoamador;

--
-- Name: actividades_usuario_id_registro_seq; Type: SEQUENCE; Schema: public; Owner: santiagoamador
--

ALTER TABLE public.actividades_usuario ALTER COLUMN id_registro ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.actividades_usuario_id_registro_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: conversaciones; Type: TABLE; Schema: public; Owner: santiagoamador
--

CREATE TABLE public.conversaciones (
    id_conversacion integer NOT NULL,
    id_usuario integer NOT NULL,
    fecha_inicio timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    estado boolean DEFAULT true
);


ALTER TABLE public.conversaciones OWNER TO santiagoamador;

--
-- Name: conversaciones_id_conversacion_seq; Type: SEQUENCE; Schema: public; Owner: santiagoamador
--

ALTER TABLE public.conversaciones ALTER COLUMN id_conversacion ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.conversaciones_id_conversacion_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: cuestionarios; Type: TABLE; Schema: public; Owner: santiagoamador
--

CREATE TABLE public.cuestionarios (
    id_cuestionario integer NOT NULL,
    titulo character varying(150) NOT NULL,
    descripcion text,
    estado boolean DEFAULT true,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.cuestionarios OWNER TO santiagoamador;

--
-- Name: cuestionarios_id_cuestionario_seq; Type: SEQUENCE; Schema: public; Owner: santiagoamador
--

ALTER TABLE public.cuestionarios ALTER COLUMN id_cuestionario ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.cuestionarios_id_cuestionario_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: mensajes_chatbot; Type: TABLE; Schema: public; Owner: santiagoamador
--

CREATE TABLE public.mensajes_chatbot (
    id_mensaje integer NOT NULL,
    id_conversacion integer NOT NULL,
    remitente character varying(20) NOT NULL,
    contenido text NOT NULL,
    fecha_envio timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.mensajes_chatbot OWNER TO santiagoamador;

--
-- Name: mensajes_chatbot_id_mensaje_seq; Type: SEQUENCE; Schema: public; Owner: santiagoamador
--

ALTER TABLE public.mensajes_chatbot ALTER COLUMN id_mensaje ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.mensajes_chatbot_id_mensaje_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: opciones_respuesta; Type: TABLE; Schema: public; Owner: santiagoamador
--

CREATE TABLE public.opciones_respuesta (
    id_opcion integer NOT NULL,
    id_pregunta integer NOT NULL,
    texto_opcion character varying(200) NOT NULL,
    valor integer
);


ALTER TABLE public.opciones_respuesta OWNER TO santiagoamador;

--
-- Name: opciones_respuesta_id_opcion_seq; Type: SEQUENCE; Schema: public; Owner: santiagoamador
--

ALTER TABLE public.opciones_respuesta ALTER COLUMN id_opcion ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.opciones_respuesta_id_opcion_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: preguntas; Type: TABLE; Schema: public; Owner: santiagoamador
--

CREATE TABLE public.preguntas (
    id_pregunta integer NOT NULL,
    id_cuestionario integer NOT NULL,
    texto_pregunta text NOT NULL,
    tipo_pregunta character varying(50) NOT NULL
);


ALTER TABLE public.preguntas OWNER TO santiagoamador;

--
-- Name: preguntas_id_pregunta_seq; Type: SEQUENCE; Schema: public; Owner: santiagoamador
--

ALTER TABLE public.preguntas ALTER COLUMN id_pregunta ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.preguntas_id_pregunta_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: recordatorios; Type: TABLE; Schema: public; Owner: santiagoamador
--

CREATE TABLE public.recordatorios (
    id_recordatorio integer NOT NULL,
    id_usuario integer NOT NULL,
    descripcion character varying(250) NOT NULL,
    fecha_hora timestamp without time zone NOT NULL,
    estado boolean DEFAULT true
);


ALTER TABLE public.recordatorios OWNER TO santiagoamador;

--
-- Name: recordatorios_id_recordatorio_seq; Type: SEQUENCE; Schema: public; Owner: santiagoamador
--

ALTER TABLE public.recordatorios ALTER COLUMN id_recordatorio ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.recordatorios_id_recordatorio_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: recursos_audio; Type: TABLE; Schema: public; Owner: santiagoamador
--

CREATE TABLE public.recursos_audio (
    id_audio integer NOT NULL,
    titulo character varying(150) NOT NULL,
    descripcion text,
    tipo character varying(50) NOT NULL,
    enlace text NOT NULL,
    duracion_segundos integer,
    estado boolean DEFAULT true
);


ALTER TABLE public.recursos_audio OWNER TO santiagoamador;

--
-- Name: recursos_audio_id_audio_seq; Type: SEQUENCE; Schema: public; Owner: santiagoamador
--

ALTER TABLE public.recursos_audio ALTER COLUMN id_audio ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.recursos_audio_id_audio_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: respuestas_usuario; Type: TABLE; Schema: public; Owner: santiagoamador
--

CREATE TABLE public.respuestas_usuario (
    id_respuesta integer NOT NULL,
    id_resultado integer NOT NULL,
    id_pregunta integer NOT NULL,
    id_opcion integer
);


ALTER TABLE public.respuestas_usuario OWNER TO santiagoamador;

--
-- Name: respuestas_usuario_id_respuesta_seq; Type: SEQUENCE; Schema: public; Owner: santiagoamador
--

ALTER TABLE public.respuestas_usuario ALTER COLUMN id_respuesta ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.respuestas_usuario_id_respuesta_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: resultados_cuestionario; Type: TABLE; Schema: public; Owner: santiagoamador
--

CREATE TABLE public.resultados_cuestionario (
    id_resultado integer NOT NULL,
    id_usuario integer NOT NULL,
    id_cuestionario integer NOT NULL,
    puntuacion integer,
    fecha_realizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.resultados_cuestionario OWNER TO santiagoamador;

--
-- Name: resultados_cuestionario_id_resultado_seq; Type: SEQUENCE; Schema: public; Owner: santiagoamador
--

ALTER TABLE public.resultados_cuestionario ALTER COLUMN id_resultado ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.resultados_cuestionario_id_resultado_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: santiagoamador
--

CREATE TABLE public.usuarios (
    id_usuario integer NOT NULL,
    nombre character varying(100) NOT NULL,
    correo character varying(150) NOT NULL,
    contrasena character varying(255) NOT NULL,
    fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.usuarios OWNER TO santiagoamador;

--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE; Schema: public; Owner: santiagoamador
--

ALTER TABLE public.usuarios ALTER COLUMN id_usuario ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.usuarios_id_usuario_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Data for Name: actividades; Type: TABLE DATA; Schema: public; Owner: santiagoamador
--

COPY public.actividades (id_actividad, nombre, descripcion, categoria, duracion_minutos, estado) FROM stdin;
1	Respiración profunda	Ejercicio para controlar la respiración y relajarse.	Respiración	5	t
2	Meditación guiada	Actividad para mejorar la tranquilidad mental.	Meditación	10	t
3	Escuchar música relajante	Escuchar sonidos para reducir el estrés.	Relajación	15	t
4	Pausa consciente	Tomar un descanso y concentrarse en el presente.	Bienestar	5	t
5	Relajación muscular	Ejercicio para liberar la tensión del cuerpo.	Relajación	10	t
\.


--
-- Data for Name: actividades_usuario; Type: TABLE DATA; Schema: public; Owner: santiagoamador
--

COPY public.actividades_usuario (id_registro, id_usuario, id_actividad, fecha_realizacion, estado) FROM stdin;
1	1	1	2026-11-26 12:57:04.800529	completada
2	1	2	2026-11-26 12:57:04.800529	completada
3	2	3	2026-11-26 12:57:04.800529	completada
4	2	4	2026-11-26 12:57:04.800529	pendiente
5	3	5	2026-11-26 12:57:04.800529	completada
\.


--
-- Data for Name: conversaciones; Type: TABLE DATA; Schema: public; Owner: santiagoamador
--

COPY public.conversaciones (id_conversacion, id_usuario, fecha_inicio, estado) FROM stdin;
1	1	2026-11-26 12:59:08.395105	t
2	2	2026-11-26 12:59:08.395105	t
3	3	2026-11-26 12:59:08.395105	t
\.


--
-- Data for Name: cuestionarios; Type: TABLE DATA; Schema: public; Owner: santiagoamador
--

COPY public.cuestionarios (id_cuestionario, titulo, descripcion, estado, fecha_creacion) FROM stdin;
1	Estado emocional	Cuestionario para conocer cómo se siente el usuario.	t	2026-11-26 12:47:51.864637
2	Nivel de estrés	Cuestionario para identificar situaciones de estrés.	t	2026-11-26 12:47:51.864637
\.


--
-- Data for Name: mensajes_chatbot; Type: TABLE DATA; Schema: public; Owner: santiagoamador
--

COPY public.mensajes_chatbot (id_mensaje, id_conversacion, remitente, contenido, fecha_envio) FROM stdin;
1	1	usuario	Hola, hoy me siento un poco estresado.	2026-11-26 12:59:22.637263
2	1	chatbot	Hola, estoy aquí para acompañarte. ¿Quieres realizar un ejercicio de respiración?	2026-11-26 12:59:22.637263
3	1	usuario	Sí, me gustaría.	2026-11-26 12:59:22.637263
4	1	chatbot	Inhala lentamente durante cuatro segundos y luego exhala despacio.	2026-11-26 12:59:22.637263
5	2	usuario	No he podido dormir bien.	2026-11-26 12:59:22.637263
6	2	chatbot	Puedes intentar escuchar sonidos relajantes antes de dormir.	2026-11-26 12:59:22.637263
7	3	usuario	Quiero hacer una actividad para relajarme.	2026-11-26 12:59:22.637263
8	3	chatbot	Te recomiendo realizar una meditación guiada.	2026-11-26 12:59:22.637263
\.


--
-- Data for Name: opciones_respuesta; Type: TABLE DATA; Schema: public; Owner: santiagoamador
--

COPY public.opciones_respuesta (id_opcion, id_pregunta, texto_opcion, valor) FROM stdin;
10	1	Muy bien	1
11	1	Regular	2
12	1	Mal	3
13	2	Nunca	1
14	2	Algunas veces	2
15	2	Frecuentemente	3
16	3	No	1
17	3	Algunas veces	2
18	3	Casi siempre	3
\.


--
-- Data for Name: preguntas; Type: TABLE DATA; Schema: public; Owner: santiagoamador
--

COPY public.preguntas (id_pregunta, id_cuestionario, texto_pregunta, tipo_pregunta) FROM stdin;
1	1	¿Cómo te has sentido últimamente?	seleccion_multiple
2	1	¿Has sentido estrés durante los últimos días?	seleccion_multiple
3	1	¿Has tenido dificultades para dormir?	seleccion_multiple
\.


--
-- Data for Name: recordatorios; Type: TABLE DATA; Schema: public; Owner: santiagoamador
--

COPY public.recordatorios (id_recordatorio, id_usuario, descripcion, fecha_hora, estado) FROM stdin;
1	1	Realizar ejercicio de respiración	2026-11-27 08:00:00	t
2	1	Escuchar música relajante	2026-11-27 18:00:00	t
3	2	Realizar meditación guiada	2026-11-27 09:00:00	t
4	3	Tomar una pausa consciente	2026-11-27 14:00:00	t
\.


--
-- Data for Name: recursos_audio; Type: TABLE DATA; Schema: public; Owner: santiagoamador
--

COPY public.recursos_audio (id_audio, titulo, descripcion, tipo, enlace, duracion_segundos, estado) FROM stdin;
1	Sonidos de lluvia	Sonido de lluvia para relajarse.	Naturaleza	https://example.com/lluvia	300	t
2	Música tranquila	Melodías suaves para reducir el estrés.	Música	https://example.com/musica	600	t
3	ASMR relajante	Sonidos suaves para descansar.	ASMR	https://example.com/asmr	480	t
4	Sonidos del mar	Olas del mar para generar tranquilidad.	Naturaleza	https://example.com/mar	360	t
5	Meditación sonora	Audio para acompañar ejercicios de meditación.	Meditación	https://example.com/meditacion	900	t
\.


--
-- Data for Name: respuestas_usuario; Type: TABLE DATA; Schema: public; Owner: santiagoamador
--

COPY public.respuestas_usuario (id_respuesta, id_resultado, id_pregunta, id_opcion) FROM stdin;
13	1	1	10
14	1	2	14
15	1	3	17
16	2	1	11
17	2	2	13
18	2	3	16
\.


--
-- Data for Name: resultados_cuestionario; Type: TABLE DATA; Schema: public; Owner: santiagoamador
--

COPY public.resultados_cuestionario (id_resultado, id_usuario, id_cuestionario, puntuacion, fecha_realizacion) FROM stdin;
1	1	1	7	2026-11-26 12:50:23.204186
2	2	1	5	2026-11-26 12:50:23.204186
3	3	2	8	2026-11-26 12:50:23.204186
\.


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: santiagoamador
--

COPY public.usuarios (id_usuario, nombre, correo, contrasena, fecha_registro) FROM stdin;
1	Juan Pérez	juan@gmail.com	hash_prueba_123	2026-11-26 12:47:29.165151
2	María López	maria@gmail.com	hash_prueba_456	2026-11-26 12:47:29.165151
3	Carlos Gómez	carlos@gmail.com	hash_prueba_789	2026-11-26 12:47:29.165151
\.


--
-- Name: actividades_id_actividad_seq; Type: SEQUENCE SET; Schema: public; Owner: santiagoamador
--

SELECT pg_catalog.setval('public.actividades_id_actividad_seq', 5, true);


--
-- Name: actividades_usuario_id_registro_seq; Type: SEQUENCE SET; Schema: public; Owner: santiagoamador
--

SELECT pg_catalog.setval('public.actividades_usuario_id_registro_seq', 5, true);


--
-- Name: conversaciones_id_conversacion_seq; Type: SEQUENCE SET; Schema: public; Owner: santiagoamador
--

SELECT pg_catalog.setval('public.conversaciones_id_conversacion_seq', 3, true);


--
-- Name: cuestionarios_id_cuestionario_seq; Type: SEQUENCE SET; Schema: public; Owner: santiagoamador
--

SELECT pg_catalog.setval('public.cuestionarios_id_cuestionario_seq', 2, true);


--
-- Name: mensajes_chatbot_id_mensaje_seq; Type: SEQUENCE SET; Schema: public; Owner: santiagoamador
--

SELECT pg_catalog.setval('public.mensajes_chatbot_id_mensaje_seq', 8, true);


--
-- Name: opciones_respuesta_id_opcion_seq; Type: SEQUENCE SET; Schema: public; Owner: santiagoamador
--

SELECT pg_catalog.setval('public.opciones_respuesta_id_opcion_seq', 27, true);


--
-- Name: preguntas_id_pregunta_seq; Type: SEQUENCE SET; Schema: public; Owner: santiagoamador
--

SELECT pg_catalog.setval('public.preguntas_id_pregunta_seq', 3, true);


--
-- Name: recordatorios_id_recordatorio_seq; Type: SEQUENCE SET; Schema: public; Owner: santiagoamador
--

SELECT pg_catalog.setval('public.recordatorios_id_recordatorio_seq', 4, true);


--
-- Name: recursos_audio_id_audio_seq; Type: SEQUENCE SET; Schema: public; Owner: santiagoamador
--

SELECT pg_catalog.setval('public.recursos_audio_id_audio_seq', 5, true);


--
-- Name: respuestas_usuario_id_respuesta_seq; Type: SEQUENCE SET; Schema: public; Owner: santiagoamador
--

SELECT pg_catalog.setval('public.respuestas_usuario_id_respuesta_seq', 18, true);


--
-- Name: resultados_cuestionario_id_resultado_seq; Type: SEQUENCE SET; Schema: public; Owner: santiagoamador
--

SELECT pg_catalog.setval('public.resultados_cuestionario_id_resultado_seq', 3, true);


--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE SET; Schema: public; Owner: santiagoamador
--

SELECT pg_catalog.setval('public.usuarios_id_usuario_seq', 3, true);


--
-- Name: actividades actividades_pkey; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.actividades
    ADD CONSTRAINT actividades_pkey PRIMARY KEY (id_actividad);


--
-- Name: actividades_usuario actividades_usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.actividades_usuario
    ADD CONSTRAINT actividades_usuario_pkey PRIMARY KEY (id_registro);


--
-- Name: conversaciones conversaciones_pkey; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.conversaciones
    ADD CONSTRAINT conversaciones_pkey PRIMARY KEY (id_conversacion);


--
-- Name: cuestionarios cuestionarios_pkey; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.cuestionarios
    ADD CONSTRAINT cuestionarios_pkey PRIMARY KEY (id_cuestionario);


--
-- Name: mensajes_chatbot mensajes_chatbot_pkey; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.mensajes_chatbot
    ADD CONSTRAINT mensajes_chatbot_pkey PRIMARY KEY (id_mensaje);


--
-- Name: opciones_respuesta opciones_respuesta_pkey; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.opciones_respuesta
    ADD CONSTRAINT opciones_respuesta_pkey PRIMARY KEY (id_opcion);


--
-- Name: preguntas preguntas_pkey; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.preguntas
    ADD CONSTRAINT preguntas_pkey PRIMARY KEY (id_pregunta);


--
-- Name: recordatorios recordatorios_pkey; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.recordatorios
    ADD CONSTRAINT recordatorios_pkey PRIMARY KEY (id_recordatorio);


--
-- Name: recursos_audio recursos_audio_pkey; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.recursos_audio
    ADD CONSTRAINT recursos_audio_pkey PRIMARY KEY (id_audio);


--
-- Name: respuestas_usuario respuestas_usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.respuestas_usuario
    ADD CONSTRAINT respuestas_usuario_pkey PRIMARY KEY (id_respuesta);


--
-- Name: resultados_cuestionario resultados_cuestionario_pkey; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.resultados_cuestionario
    ADD CONSTRAINT resultados_cuestionario_pkey PRIMARY KEY (id_resultado);


--
-- Name: usuarios usuarios_correo_key; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_correo_key UNIQUE (correo);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id_usuario);


--
-- Name: actividades_usuario actividades_usuario_id_actividad_fkey; Type: FK CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.actividades_usuario
    ADD CONSTRAINT actividades_usuario_id_actividad_fkey FOREIGN KEY (id_actividad) REFERENCES public.actividades(id_actividad);


--
-- Name: actividades_usuario actividades_usuario_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.actividades_usuario
    ADD CONSTRAINT actividades_usuario_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: conversaciones conversaciones_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.conversaciones
    ADD CONSTRAINT conversaciones_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario) ON DELETE CASCADE;


--
-- Name: mensajes_chatbot mensajes_chatbot_id_conversacion_fkey; Type: FK CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.mensajes_chatbot
    ADD CONSTRAINT mensajes_chatbot_id_conversacion_fkey FOREIGN KEY (id_conversacion) REFERENCES public.conversaciones(id_conversacion) ON DELETE CASCADE;


--
-- Name: opciones_respuesta opciones_respuesta_id_pregunta_fkey; Type: FK CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.opciones_respuesta
    ADD CONSTRAINT opciones_respuesta_id_pregunta_fkey FOREIGN KEY (id_pregunta) REFERENCES public.preguntas(id_pregunta) ON DELETE CASCADE;


--
-- Name: preguntas preguntas_id_cuestionario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.preguntas
    ADD CONSTRAINT preguntas_id_cuestionario_fkey FOREIGN KEY (id_cuestionario) REFERENCES public.cuestionarios(id_cuestionario) ON DELETE CASCADE;


--
-- Name: recordatorios recordatorios_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.recordatorios
    ADD CONSTRAINT recordatorios_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario) ON DELETE CASCADE;


--
-- Name: respuestas_usuario respuestas_usuario_id_opcion_fkey; Type: FK CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.respuestas_usuario
    ADD CONSTRAINT respuestas_usuario_id_opcion_fkey FOREIGN KEY (id_opcion) REFERENCES public.opciones_respuesta(id_opcion);


--
-- Name: respuestas_usuario respuestas_usuario_id_pregunta_fkey; Type: FK CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.respuestas_usuario
    ADD CONSTRAINT respuestas_usuario_id_pregunta_fkey FOREIGN KEY (id_pregunta) REFERENCES public.preguntas(id_pregunta);


--
-- Name: respuestas_usuario respuestas_usuario_id_resultado_fkey; Type: FK CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.respuestas_usuario
    ADD CONSTRAINT respuestas_usuario_id_resultado_fkey FOREIGN KEY (id_resultado) REFERENCES public.resultados_cuestionario(id_resultado) ON DELETE CASCADE;


--
-- Name: resultados_cuestionario resultados_cuestionario_id_cuestionario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.resultados_cuestionario
    ADD CONSTRAINT resultados_cuestionario_id_cuestionario_fkey FOREIGN KEY (id_cuestionario) REFERENCES public.cuestionarios(id_cuestionario);


--
-- Name: resultados_cuestionario resultados_cuestionario_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: santiagoamador
--

ALTER TABLE ONLY public.resultados_cuestionario
    ADD CONSTRAINT resultados_cuestionario_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- PostgreSQL database dump complete
--

\unrestrict GaOdKQmmD8glf9yfSDAhGfCNl2KbsvBFArEPhBGPhcXd1udKo6sT45hHur6WRHI

