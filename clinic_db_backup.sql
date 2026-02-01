--
-- PostgreSQL database dump
--

\restrict ZYHsyJ3AcogyM13l6CY89thHkNgD9MaxJudRj4a4QrJ2q5Mz7FMBS7MEPtUVHUp

-- Dumped from database version 15.15 (Debian 15.15-1.pgdg13+1)
-- Dumped by pg_dump version 15.15 (Debian 15.15-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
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
-- Name: app_config; Type: TABLE; Schema: public; Owner: clinic_user
--

CREATE TABLE public.app_config (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    clinic_id character varying NOT NULL,
    app_name text DEFAULT 'PetClinic AI'::text NOT NULL,
    app_icon_url text,
    primary_color text DEFAULT '#4F46E5'::text,
    api_base_url text,
    webhook_url text,
    webhook_secret text,
    features jsonb DEFAULT '{}'::jsonb,
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.app_config OWNER TO clinic_user;

--
-- Name: appointments; Type: TABLE; Schema: public; Owner: clinic_user
--

CREATE TABLE public.appointments (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    clinic_id character varying,
    pet_id character varying NOT NULL,
    doctor_id character varying,
    date text NOT NULL,
    "time" text NOT NULL,
    type text NOT NULL,
    status text DEFAULT 'scheduled'::text,
    notes text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.appointments OWNER TO clinic_user;

--
-- Name: checkups; Type: TABLE; Schema: public; Owner: clinic_user
--

CREATE TABLE public.checkups (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    pet_id character varying NOT NULL,
    date text NOT NULL,
    symptoms text NOT NULL,
    diagnosis text NOT NULL,
    notes text,
    doctor_id character varying,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.checkups OWNER TO clinic_user;

--
-- Name: doctors; Type: TABLE; Schema: public; Owner: clinic_user
--

CREATE TABLE public.doctors (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    username text NOT NULL,
    password text NOT NULL,
    name text NOT NULL,
    email text,
    phone text,
    specialization text,
    avatar_url text,
    clinic_id character varying,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    last_login_at timestamp without time zone
);


ALTER TABLE public.doctors OWNER TO clinic_user;

--
-- Name: home_announcements; Type: TABLE; Schema: public; Owner: clinic_user
--

CREATE TABLE public.home_announcements (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    clinic_id character varying NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    type text DEFAULT 'info'::text NOT NULL,
    image_url text,
    link_url text,
    is_active boolean DEFAULT true,
    priority integer DEFAULT 0,
    start_date timestamp without time zone,
    end_date timestamp without time zone,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.home_announcements OWNER TO clinic_user;

--
-- Name: pets; Type: TABLE; Schema: public; Owner: clinic_user
--

CREATE TABLE public.pets (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    clinic_id character varying,
    name text NOT NULL,
    species text NOT NULL,
    breed text,
    age text,
    gender text,
    weight text,
    owner text NOT NULL,
    owner_phone text,
    owner_email text,
    photo_url text,
    status text DEFAULT 'active'::text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.pets OWNER TO clinic_user;

--
-- Name: prescriptions; Type: TABLE; Schema: public; Owner: clinic_user
--

CREATE TABLE public.prescriptions (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    pet_id character varying NOT NULL,
    checkup_id character varying,
    medicine text NOT NULL,
    dosage text NOT NULL,
    duration text NOT NULL,
    instructions text,
    attachments jsonb DEFAULT '[]'::jsonb,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.prescriptions OWNER TO clinic_user;

--
-- Data for Name: app_config; Type: TABLE DATA; Schema: public; Owner: clinic_user
--

COPY public.app_config (id, clinic_id, app_name, app_icon_url, primary_color, api_base_url, webhook_url, webhook_secret, features, updated_at) FROM stdin;
\.


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: clinic_user
--

COPY public.appointments (id, clinic_id, pet_id, doctor_id, date, "time", type, status, notes, created_at) FROM stdin;
\.


--
-- Data for Name: checkups; Type: TABLE DATA; Schema: public; Owner: clinic_user
--

COPY public.checkups (id, pet_id, date, symptoms, diagnosis, notes, doctor_id, created_at) FROM stdin;
\.


--
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: clinic_user
--

COPY public.doctors (id, username, password, name, email, phone, specialization, avatar_url, clinic_id, is_active, created_at, last_login_at) FROM stdin;
doc-1	doctor	petclinic123	Dr-Demo	\N	\N	\N	\N	\N	t	2026-01-18 13:25:26.652627	\N
\.


--
-- Data for Name: home_announcements; Type: TABLE DATA; Schema: public; Owner: clinic_user
--

COPY public.home_announcements (id, clinic_id, title, message, type, image_url, link_url, is_active, priority, start_date, end_date, created_at) FROM stdin;
\.


--
-- Data for Name: pets; Type: TABLE DATA; Schema: public; Owner: clinic_user
--

COPY public.pets (id, clinic_id, name, species, breed, age, gender, weight, owner, owner_phone, owner_email, photo_url, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: prescriptions; Type: TABLE DATA; Schema: public; Owner: clinic_user
--

COPY public.prescriptions (id, pet_id, checkup_id, medicine, dosage, duration, instructions, attachments, created_at) FROM stdin;
\.


--
-- Name: app_config app_config_clinic_id_unique; Type: CONSTRAINT; Schema: public; Owner: clinic_user
--

ALTER TABLE ONLY public.app_config
    ADD CONSTRAINT app_config_clinic_id_unique UNIQUE (clinic_id);


--
-- Name: app_config app_config_pkey; Type: CONSTRAINT; Schema: public; Owner: clinic_user
--

ALTER TABLE ONLY public.app_config
    ADD CONSTRAINT app_config_pkey PRIMARY KEY (id);


--
-- Name: appointments appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: clinic_user
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_pkey PRIMARY KEY (id);


--
-- Name: checkups checkups_pkey; Type: CONSTRAINT; Schema: public; Owner: clinic_user
--

ALTER TABLE ONLY public.checkups
    ADD CONSTRAINT checkups_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: clinic_user
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_username_unique; Type: CONSTRAINT; Schema: public; Owner: clinic_user
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_username_unique UNIQUE (username);


--
-- Name: home_announcements home_announcements_pkey; Type: CONSTRAINT; Schema: public; Owner: clinic_user
--

ALTER TABLE ONLY public.home_announcements
    ADD CONSTRAINT home_announcements_pkey PRIMARY KEY (id);


--
-- Name: pets pets_pkey; Type: CONSTRAINT; Schema: public; Owner: clinic_user
--

ALTER TABLE ONLY public.pets
    ADD CONSTRAINT pets_pkey PRIMARY KEY (id);


--
-- Name: prescriptions prescriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: clinic_user
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_pkey PRIMARY KEY (id);


--
-- PostgreSQL database dump complete
--

\unrestrict ZYHsyJ3AcogyM13l6CY89thHkNgD9MaxJudRj4a4QrJ2q5Mz7FMBS7MEPtUVHUp

