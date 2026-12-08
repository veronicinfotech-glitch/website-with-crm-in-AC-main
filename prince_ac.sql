-- MariaDB dump 10.19  Distrib 10.4.28-MariaDB, for Linux (x86_64)
--
-- Host: localhost    Database: prince_ac
-- ------------------------------------------------------
-- Server version	10.4.28-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `admins`
--

DROP TABLE IF EXISTS `admins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `admins` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(150) NOT NULL,
  `email_address` varchar(150) NOT NULL,
  `phone_number` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin','office_staff','technician') NOT NULL DEFAULT 'office_staff',
  `base_salary` decimal(12,2) DEFAULT 25000.00,
  `designation` varchar(100) DEFAULT 'Staff Member',
  `phone` varchar(30) DEFAULT NULL,
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_token_expires_at` datetime DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email_address` (`email_address`),
  KEY `idx_admins_email` (`email_address`),
  KEY `idx_admins_role` (`role`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admins`
--

LOCK TABLES `admins` WRITE;
/*!40000 ALTER TABLE `admins` DISABLE KEYS */;
INSERT INTO `admins` VALUES (1,'Prince AC Admin','admin@princeac.com',NULL,'$2y$10$WdXX8fFEhYlUJsCJB5NUcuggpEkrlxCKExaDu6tMUg5Ic6pFq23N2','admin',25000.00,'Staff Member',NULL,NULL,NULL,1,'2026-07-30 10:01:11','2026-07-30 10:01:11'),(2,'karan','karan@gmail.com','965555988','$2y$10$209UWuE4vKms/6y6GazCSOL0vPb7v0mHhfYk/bKt3/f6AVrACoKqe','technician',25000.00,'Staff Member',NULL,NULL,NULL,1,'2026-07-30 10:40:07','2026-07-30 10:40:07'),(3,'mahesh','mahesh@gmail.com','9067845632','$2y$10$I0UwpTyj0CwZWDZT1xMopuVnmbVhIAxbw1QwPr7pGiXUCLTF9uIYK','technician',25000.00,'AC Technician','9067845632',NULL,NULL,1,'2026-07-30 17:54:09','2026-07-30 17:54:09'),(4,'vija odedra','vijay@gmail.com','1234554321','$2y$10$kND5qaNyWtmqk7GJn.Xp9eY.KX9nLbHnFnBk6W3jcgt9oK05iThlG','technician',25000.00,'Staff Member',NULL,NULL,NULL,1,'2026-10-16 10:04:31','2026-10-16 10:04:31'),(5,'Test Technician','testtech123@princeac.com','+919876543210','$2y$10$wtHNr9YoawxpWPinb3ZD8Ol5sl8Rk2VCyV8Gvh5wCkbYVWfuB51Ri','technician',25000.00,'Staff Member',NULL,NULL,NULL,1,'2026-10-16 10:04:41','2026-10-16 10:04:41');
/*!40000 ALTER TABLE `admins` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `attendance` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `admin_id` int(11) NOT NULL,
  `attendance_date` date NOT NULL,
  `status` enum('present','absent','half_day','on_leave') NOT NULL DEFAULT 'present',
  `check_in_time` time DEFAULT NULL,
  `check_out_time` time DEFAULT NULL,
  `overtime_hours` decimal(5,2) DEFAULT 0.00,
  `notes` text DEFAULT NULL,
  `marked_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_attendance_day` (`admin_id`,`attendance_date`),
  KEY `marked_by` (`marked_by`),
  CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`) ON DELETE CASCADE,
  CONSTRAINT `attendance_ibfk_2` FOREIGN KEY (`marked_by`) REFERENCES `admins` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES (1,2,'2026-07-30','present','09:00:00','18:00:00',0.00,NULL,1,'2026-07-30 10:44:04'),(2,3,'2026-07-30','present','09:00:00','18:00:00',0.00,'',1,'2026-07-30 17:54:31'),(3,1,'2026-07-30','present','09:00:00','18:00:00',0.00,'',1,'2026-07-30 17:54:59'),(4,3,'2026-07-31','present','09:00:00','18:00:00',0.00,'',1,'2026-07-31 10:47:16'),(5,2,'2026-07-31','present','09:00:00','18:00:00',0.00,'',1,'2026-07-31 10:47:25'),(6,2,'2026-08-05','present','09:00:00','18:00:00',0.00,'',1,'2026-08-05 10:11:11');
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_services`
--

DROP TABLE IF EXISTS `booking_services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `booking_services` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `booking_id` int(11) NOT NULL,
  `service_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_booking_service` (`booking_id`,`service_id`),
  KEY `service_id` (`service_id`),
  CONSTRAINT `booking_services_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `booking_services_ibfk_2` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_services`
--

LOCK TABLES `booking_services` WRITE;
/*!40000 ALTER TABLE `booking_services` DISABLE KEYS */;
INSERT INTO `booking_services` VALUES (1,1,1),(2,1,2),(3,2,1),(4,2,2),(5,2,4),(6,3,1),(7,4,1),(8,5,1),(9,6,1),(10,7,1),(11,8,1),(12,9,1),(13,10,1),(14,10,4),(15,11,1),(16,11,4),(17,12,1),(18,13,1),(19,13,2),(20,14,1),(21,14,4),(22,15,1),(23,15,2),(24,16,1),(25,17,1),(26,18,1),(27,19,1);
/*!40000 ALTER TABLE `booking_services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `bookings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `full_name` varchar(150) NOT NULL,
  `email_address` varchar(150) NOT NULL,
  `phone_number` varchar(20) NOT NULL,
  `service_location_address` text NOT NULL,
  `dispatch_mode` enum('standard_onsite_visit','emergency_dispatch_24_7') NOT NULL DEFAULT 'standard_onsite_visit',
  `preferred_time_slot` enum('morning_9_12','afternoon_12_4','evening_4_8') NOT NULL,
  `select_date` date NOT NULL,
  `select_time_slot` varchar(50) NOT NULL,
  `message_requirements` text DEFAULT NULL,
  `booking_status` enum('pending','confirmed','technician_assigned','in_progress','completed','cancelled') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `idx_bookings_date` (`select_date`),
  KEY `idx_bookings_status` (`booking_status`),
  KEY `idx_bookings_created` (`created_at`),
  CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (1,1,'Rajesh Kumar','rajesh@gmail.com','9876543210','102 Royal Complex, Kalawad Road, Rajkot','standard_onsite_visit','morning_9_12','2026-08-05','09:00 am - 12:00 pm','AC is not cooling properly in master bedroom','pending','2026-07-30 10:33:46','2026-07-30 10:33:46'),(2,2,'odedra vijay','odedravijay2006@gmial.com','9876543210','rajkot','standard_onsite_visit','afternoon_12_4','2026-07-31','12:00 pm - 04:00 pm','','pending','2026-07-30 10:36:16','2026-07-30 10:36:16'),(3,3,'ram bhai','ram@gmail.com','910657896','vinchhiya','standard_onsite_visit','afternoon_12_4','2026-08-01','12:00 pm - 04:00 pm','repering','pending','2026-07-30 11:21:38','2026-07-30 11:21:38'),(4,4,'harshil danidhariya','harshil@gmail.com','9563258474','morbi','standard_onsite_visit','morning_9_12','2026-08-06','12:00 pm - 04:00 pm','repering','pending','2026-07-30 11:28:07','2026-07-30 11:28:07'),(5,5,'Vansh gohel','vansh@gmail.com','9585632548','rajkot','emergency_dispatch_24_7','afternoon_12_4','2026-08-07','04:00 pm - 08:00 pm','repering','pending','2026-07-30 11:40:28','2026-07-30 11:40:28'),(6,9,'abhira sarma','abhira45@gmail.com','9510078654','rajkot','standard_onsite_visit','morning_9_12','2026-07-31','09:00 am - 12:00 pm','','pending','2026-07-31 10:40:48','2026-07-31 10:40:48'),(7,10,'manoj','manoj@gmail.com','0999087890','rajkot','standard_onsite_visit','morning_9_12','2026-07-06','12:00 pm - 04:00 pm','','pending','2026-07-31 10:52:24','2026-07-31 10:52:24'),(8,13,'vijay odedra','vijay111@gmail.com','9510075279','rajkot','standard_onsite_visit','morning_9_12','2026-08-05','09:00 am - 12:00 pm','hello','pending','2026-08-05 09:30:06','2026-08-05 09:30:06'),(9,13,'vijay odedra','vijay111@gmail.com','9510075279','gyugw','standard_onsite_visit','afternoon_12_4','2026-10-08','09:00 am - 12:00 pm','','pending','2026-08-05 10:08:04','2026-08-05 10:08:04'),(10,13,'vijay odedra','vijay111@gmail.com','9510075279','rajkot','standard_onsite_visit','afternoon_12_4','2026-08-05','09:00 am - 12:00 pm','i need service','pending','2026-08-05 10:20:18','2026-08-05 10:20:18'),(11,14,'vansh','vansh12@gmail.com','9870698754','9825860118','standard_onsite_visit','afternoon_12_4','2026-08-06','12:00 pm - 04:00 pm','hello brothers','pending','2026-08-05 10:49:48','2026-08-05 10:49:48'),(12,14,'vansh','vansh12@gmail.com','9870698754','rajkot','standard_onsite_visit','morning_9_12','2026-08-05','09:00 am - 12:00 pm','hello brother','pending','2026-08-05 10:51:55','2026-08-05 10:51:55'),(13,14,'vansh','vansh12@gmail.com','9870698754','rajkot','standard_onsite_visit','afternoon_12_4','2026-08-07','12:00 pm - 04:00 pm','hello','pending','2026-08-05 11:03:13','2026-08-05 11:03:13'),(14,14,'vansh','vansh12@gmail.com','9870698754','porbander','standard_onsite_visit','evening_4_8','2026-08-13','04:00 pm - 08:00 pm','hello brother how can halp you','pending','2026-08-05 11:07:37','2026-08-05 11:07:37'),(15,14,'vansh','vansh12@gmail.com','9870698754','rajkot','standard_onsite_visit','morning_9_12','2026-08-05','09:00 am - 12:00 pm','hello','pending','2026-08-05 11:25:26','2026-08-05 11:25:26'),(16,14,'vansh','vansh12@gmail.com','9870698754','rajkot','standard_onsite_visit','morning_9_12','2026-08-05','09:00 am - 12:00 pm','j8chds8fjhds','pending','2026-08-05 11:31:00','2026-08-05 11:31:00'),(17,14,'vansh','vansh12@gmail.com','9870698754','porbander','standard_onsite_visit','morning_9_12','2026-08-05','09:00 am - 12:00 pm','hello','pending','2026-08-05 11:47:17','2026-08-05 11:47:17'),(18,14,'vansh','vansh12@gmail.com','9870698754','rajkot','standard_onsite_visit','morning_9_12','2026-08-05','09:00 am - 12:00 pm','hello','pending','2026-08-05 11:52:54','2026-08-05 11:52:54'),(19,14,'vansh','vansh12@gmail.com','9870698754','rajkot','standard_onsite_visit','morning_9_12','2026-08-05','09:00 am - 12:00 pm','hello','pending','2026-08-05 11:54:34','2026-08-05 11:54:34');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_messages`
--

DROP TABLE IF EXISTS `contact_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `contact_messages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(150) NOT NULL,
  `email_address` varchar(150) NOT NULL,
  `phone_number` varchar(20) NOT NULL,
  `inquiry_topic` enum('general_inquiry','ac_repair_request','commercial_hvac','amc_maintenance') NOT NULL DEFAULT 'general_inquiry',
  `message_requirements` varchar(500) NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_contact_created` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_messages`
--

LOCK TABLES `contact_messages` WRITE;
/*!40000 ALTER TABLE `contact_messages` DISABLE KEYS */;
INSERT INTO `contact_messages` VALUES (1,'Amit Shah','amit.shah@gmail.com','9825012345','ac_repair_request','Compressor tripping in VRF unit at showroom',0,'2026-07-30 11:10:28'),(2,'vijay','vijay@gmail.com','9876547893','general_inquiry','installtion',0,'2026-07-30 11:17:57'),(3,'nikhil','nikhil@gamil.com','7984753638','ac_repair_request','repering',0,'2026-07-30 14:38:14'),(4,'vivek','vkhokhar247@gmail.com','9510469165','ac_repair_request','hello vijay',0,'2026-08-05 10:30:24');
/*!40000 ALTER TABLE `contact_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inventory_items`
--

DROP TABLE IF EXISTS `inventory_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `inventory_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_code` varchar(100) DEFAULT NULL,
  `item_name` varchar(150) NOT NULL,
  `item_category` varchar(100) DEFAULT NULL,
  `unit` varchar(30) NOT NULL DEFAULT 'pcs',
  `current_stock` decimal(10,2) NOT NULL DEFAULT 0.00,
  `low_stock_threshold` decimal(10,2) NOT NULL DEFAULT 5.00,
  `unit_price` decimal(12,2) NOT NULL DEFAULT 0.00,
  `purchase_price` decimal(12,2) DEFAULT 0.00,
  `selling_price` decimal(12,2) DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_inventory_stock` (`current_stock`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inventory_items`
--

LOCK TABLES `inventory_items` WRITE;
/*!40000 ALTER TABLE `inventory_items` DISABLE KEYS */;
INSERT INTO `inventory_items` VALUES (1,'PRT-101','coper pipe','Spare Parts','piece',11.00,5.00,250.00,0.00,0.00,'2026-07-30 10:47:04','2026-10-16 10:59:14'),(2,'PRT-102','Copper Pipe 1/4 inch','Piping & Tubing','pcs',20.00,5.00,250.00,180.00,250.00,'2026-07-30 15:23:50','2026-10-16 10:59:14'),(3,'PRT-103','coper pipe 1/2','Spare Parts','piece',20.00,5.00,240.00,240.00,240.00,'2026-07-30 15:23:50','2026-10-16 10:59:14'),(4,'PRT-104','AC Dual Run Capacitor 45+5 MFD','Electrical Components','pcs',35.00,10.00,450.00,0.00,0.00,'2026-10-16 10:59:14','2026-10-16 10:59:14'),(5,'PRT-105','Refrigerant R-32 Eco Gas Can 1kg','Refrigerants','can',25.00,5.00,850.00,0.00,0.00,'2026-10-16 10:59:14','2026-10-16 10:59:14'),(6,'PRT-106','AC Contactor 2-Pole 30A Heavy Duty','Electrical Components','pcs',18.00,5.00,620.00,0.00,0.00,'2026-10-16 10:59:14','2026-10-16 10:59:14'),(7,'PRT-107','Universal Inverter PCB Control Board','Electronics','pcs',12.00,3.00,2400.00,0.00,0.00,'2026-10-16 10:59:14','2026-10-16 10:59:14'),(8,'PRT-108','Brass Flare Nut 1/4 & 3/8 Set','Piping & Tubing','set',50.00,15.00,120.00,0.00,0.00,'2026-10-16 10:59:14','2026-10-16 10:59:14'),(9,'PRT-109','Anti-Bacterial AC Air Filter Mesh','Filtration','pair',40.00,10.00,350.00,0.00,0.00,'2026-10-16 10:59:14','2026-10-16 10:59:14');
/*!40000 ALTER TABLE `inventory_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invoice_items`
--

DROP TABLE IF EXISTS `invoice_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `invoice_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `invoice_id` int(11) NOT NULL,
  `product_code` varchar(100) DEFAULT NULL,
  `item_description` varchar(255) NOT NULL,
  `quantity` decimal(10,2) NOT NULL DEFAULT 1.00,
  `unit_price` decimal(12,2) NOT NULL,
  `gst_rate` decimal(5,2) NOT NULL DEFAULT 18.00,
  `line_total` decimal(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `invoice_id` (`invoice_id`),
  CONSTRAINT `invoice_items_ibfk_1` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoice_items`
--

LOCK TABLES `invoice_items` WRITE;
/*!40000 ALTER TABLE `invoice_items` DISABLE KEYS */;
INSERT INTO `invoice_items` VALUES (2,2,NULL,'Service Charge',1.00,2500.00,0.00,2500.00),(3,2,NULL,'Spare Parts',1.00,1200.00,0.00,1200.00),(4,2,NULL,'Gas Charge',1.00,800.00,0.00,800.00),(5,2,NULL,'Labour Charge',1.00,500.00,0.00,500.00),(6,2,NULL,'other cost',1.00,0.00,0.00,0.00),(7,5,'PRD-AC-01','Copper Pipe 1/4 inch',2.00,250.00,0.00,500.00),(8,5,'SRV-GAS-01','Gas Refilling Charge',1.00,800.00,0.00,800.00);
/*!40000 ALTER TABLE `invoice_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invoices`
--

DROP TABLE IF EXISTS `invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `invoices` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `invoice_number` varchar(50) NOT NULL,
  `booking_id` int(11) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `customer_name` varchar(150) NOT NULL,
  `customer_phone` varchar(20) DEFAULT NULL,
  `customer_gstin` varchar(20) DEFAULT NULL,
  `billing_address` text DEFAULT NULL,
  `customer_state` varchar(100) DEFAULT NULL,
  `company_state` varchar(100) NOT NULL DEFAULT 'Gujarat',
  `subtotal` decimal(12,2) NOT NULL DEFAULT 0.00,
  `cgst_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `sgst_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `discount_amount` decimal(12,2) DEFAULT 0.00,
  `igst_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `total_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `amount_paid` decimal(12,2) NOT NULL DEFAULT 0.00,
  `amount_due` decimal(12,2) NOT NULL DEFAULT 0.00,
  `payment_status` enum('unpaid','partial','paid') NOT NULL DEFAULT 'unpaid',
  `invoice_date` date NOT NULL,
  `due_date` date DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `invoice_number` (`invoice_number`),
  KEY `booking_id` (`booking_id`),
  KEY `user_id` (`user_id`),
  KEY `created_by` (`created_by`),
  KEY `idx_invoices_status` (`payment_status`),
  KEY `idx_invoices_date` (`invoice_date`),
  CONSTRAINT `invoices_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE SET NULL,
  CONSTRAINT `invoices_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `invoices_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `admins` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoices`
--

LOCK TABLES `invoices` WRITE;
/*!40000 ALTER TABLE `invoices` DISABLE KEYS */;
INSERT INTO `invoices` VALUES (2,'REC-2026-000002',NULL,NULL,'ram',NULL,'','Rajkot, Gujarat','Gujarat','Gujarat',5000.00,0.00,0.00,0.00,0.00,5000.00,5000.00,0.00,'paid','2026-07-30','2026-08-13',1,'2026-07-30 12:57:48','2026-07-30 13:05:40'),(5,'REC-2026-000003',NULL,NULL,'Vijay Odedra','+91 99999 88888',NULL,'Porbandar, Gujarat','Gujarat','Gujarat',1300.00,0.00,0.00,100.00,0.00,1200.00,1200.00,0.00,'paid','2026-10-16',NULL,1,'2026-10-16 10:05:44','2026-10-16 10:05:44');
/*!40000 ALTER TABLE `invoices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lead_status_history`
--

DROP TABLE IF EXISTS `lead_status_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `lead_status_history` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `lead_id` int(11) NOT NULL,
  `status` enum('New','Contacted','Follow-up','Quotation Sent','Won','Lost') NOT NULL,
  `changed_by` int(11) DEFAULT NULL,
  `changed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `lead_id` (`lead_id`),
  KEY `changed_by` (`changed_by`),
  CONSTRAINT `lead_status_history_ibfk_1` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE,
  CONSTRAINT `lead_status_history_ibfk_2` FOREIGN KEY (`changed_by`) REFERENCES `admins` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=62 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lead_status_history`
--

LOCK TABLES `lead_status_history` WRITE;
/*!40000 ALTER TABLE `lead_status_history` DISABLE KEYS */;
INSERT INTO `lead_status_history` VALUES (1,1,'New',NULL,'2026-07-30 10:33:46'),(2,2,'New',NULL,'2026-07-30 10:36:16'),(3,2,'Follow-up',1,'2026-07-30 10:37:09'),(4,1,'Contacted',1,'2026-07-30 10:37:17'),(5,1,'Quotation Sent',1,'2026-07-30 10:37:28'),(6,1,'Won',1,'2026-07-30 10:37:32'),(7,2,'Won',1,'2026-07-30 10:54:24'),(8,4,'New',NULL,'2026-07-30 11:10:28'),(9,5,'New',NULL,'2026-07-30 11:17:57'),(10,6,'New',NULL,'2026-07-30 11:21:38'),(11,7,'New',NULL,'2026-07-30 11:28:07'),(12,8,'New',NULL,'2026-07-30 11:40:28'),(13,8,'Follow-up',1,'2026-07-30 11:41:17'),(14,7,'Contacted',1,'2026-07-30 11:41:57'),(15,6,'Contacted',1,'2026-07-30 11:42:03'),(16,6,'Quotation Sent',1,'2026-07-30 11:42:07'),(17,9,'New',NULL,'2026-07-30 14:38:14'),(18,8,'Quotation Sent',1,'2026-07-30 18:37:14'),(19,8,'Lost',1,'2026-07-30 18:37:45'),(20,10,'New',NULL,'2026-07-31 10:40:48'),(21,10,'Contacted',1,'2026-07-31 10:45:04'),(22,10,'Follow-up',1,'2026-07-31 10:45:08'),(23,10,'Quotation Sent',1,'2026-07-31 10:45:12'),(24,6,'Won',1,'2026-07-31 10:45:16'),(25,9,'Contacted',1,'2026-07-31 10:45:22'),(26,9,'Follow-up',1,'2026-07-31 10:45:26'),(27,9,'Quotation Sent',1,'2026-07-31 10:45:31'),(28,9,'Lost',1,'2026-07-31 10:45:37'),(29,11,'New',NULL,'2026-07-31 10:52:24'),(30,12,'New',NULL,'2026-08-05 09:30:06'),(31,13,'New',NULL,'2026-08-05 10:08:04'),(32,13,'Contacted',1,'2026-08-05 10:08:56'),(33,13,'Follow-up',1,'2026-08-05 10:09:26'),(34,10,'Won',1,'2026-08-05 10:09:29'),(35,14,'New',NULL,'2026-08-05 10:20:18'),(36,14,'Contacted',1,'2026-08-05 10:20:48'),(37,14,'Follow-up',1,'2026-08-05 10:20:52'),(38,14,'New',1,'2026-08-05 10:20:56'),(39,14,'Contacted',1,'2026-08-05 10:24:08'),(40,14,'Follow-up',1,'2026-08-05 10:24:24'),(41,15,'New',NULL,'2026-08-05 10:30:24'),(42,16,'New',NULL,'2026-08-05 10:49:48'),(43,17,'New',NULL,'2026-08-05 10:51:55'),(44,18,'New',NULL,'2026-08-05 11:03:13'),(45,19,'New',NULL,'2026-08-05 11:07:37'),(46,20,'New',NULL,'2026-08-05 11:25:26'),(47,20,'Contacted',1,'2026-08-05 11:26:04'),(48,21,'New',NULL,'2026-08-05 11:31:00'),(49,21,'Follow-up',1,'2026-08-05 11:31:39'),(50,19,'Contacted',1,'2026-08-05 11:31:41'),(51,18,'Contacted',1,'2026-08-05 11:31:43'),(52,17,'Contacted',1,'2026-08-05 11:31:46'),(53,16,'Contacted',1,'2026-08-05 11:31:50'),(54,15,'Contacted',1,'2026-08-05 11:31:52'),(55,12,'Follow-up',1,'2026-08-05 11:31:55'),(56,11,'Contacted',1,'2026-08-05 11:31:57'),(57,5,'Contacted',1,'2026-08-05 11:31:59'),(58,4,'Contacted',1,'2026-08-05 11:32:01'),(59,22,'New',NULL,'2026-08-05 11:47:17'),(60,23,'New',NULL,'2026-08-05 11:52:54'),(61,24,'New',NULL,'2026-08-05 11:54:34');
/*!40000 ALTER TABLE `lead_status_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leads`
--

DROP TABLE IF EXISTS `leads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `leads` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `booking_id` int(11) DEFAULT NULL,
  `contact_message_id` int(11) DEFAULT NULL,
  `customer_name` varchar(150) NOT NULL,
  `phone_number` varchar(20) NOT NULL,
  `email_address` varchar(150) DEFAULT NULL,
  `source` enum('Website','Website - Contact Form','Phone Call','WhatsApp','Walk-in','Referral','Other') NOT NULL DEFAULT 'Website',
  `service_type` varchar(150) DEFAULT NULL,
  `status` enum('New','Contacted','Follow-up','Quotation Sent','Won','Lost') NOT NULL DEFAULT 'New',
  `assigned_to` int(11) DEFAULT NULL,
  `follow_up_due` datetime DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `booking_id` (`booking_id`),
  KEY `contact_message_id` (`contact_message_id`),
  KEY `assigned_to` (`assigned_to`),
  KEY `created_by` (`created_by`),
  KEY `idx_leads_status` (`status`),
  KEY `idx_leads_source` (`source`),
  KEY `idx_leads_follow_up` (`follow_up_due`),
  KEY `idx_leads_created` (`created_at`),
  CONSTRAINT `leads_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE SET NULL,
  CONSTRAINT `leads_ibfk_2` FOREIGN KEY (`contact_message_id`) REFERENCES `contact_messages` (`id`) ON DELETE SET NULL,
  CONSTRAINT `leads_ibfk_3` FOREIGN KEY (`assigned_to`) REFERENCES `admins` (`id`) ON DELETE SET NULL,
  CONSTRAINT `leads_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `admins` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leads`
--

LOCK TABLES `leads` WRITE;
/*!40000 ALTER TABLE `leads` DISABLE KEYS */;
INSERT INTO `leads` VALUES (1,1,NULL,'Rajesh Kumar','9876543210','rajesh@gmail.com','Website','VRF Air Conditioning Systems, Ductable Air Conditioning Systems','Won',NULL,'2026-07-31 12:33:46',NULL,NULL,'2026-07-30 10:33:46','2026-07-30 10:37:32'),(2,2,NULL,'odedra vijay','9876543210','odedravijay2006@gmial.com','Website','VRF Air Conditioning Systems, Ductable Air Conditioning Systems, HVAC Testing & Commissioning','Won',NULL,'2026-07-31 12:36:16',NULL,NULL,'2026-07-30 10:36:16','2026-07-30 10:54:24'),(4,NULL,1,'Amit Shah','9825012345','amit.shah@gmail.com','Website - Contact Form','AC Repair Request','Contacted',NULL,'2026-07-31 13:10:28','Compressor tripping in VRF unit at showroom',NULL,'2026-07-30 11:10:28','2026-08-05 11:32:01'),(5,NULL,2,'vijay','9876547893','vijay@gmail.com','Website - Contact Form','General Inquiry','Contacted',NULL,'2026-07-31 13:17:57','installtion',NULL,'2026-07-30 11:17:57','2026-08-05 11:31:59'),(6,3,NULL,'ram bhai','910657896','ram@gmail.com','Website','VRF Air Conditioning Systems','Won',NULL,'2026-07-31 13:21:38',NULL,NULL,'2026-07-30 11:21:38','2026-07-31 10:45:16'),(7,4,NULL,'harshil danidhariya','9563258474','harshil@gmail.com','Website','VRF Air Conditioning Systems','Contacted',NULL,'2026-07-31 13:28:07',NULL,NULL,'2026-07-30 11:28:07','2026-07-30 11:41:57'),(8,5,NULL,'Vansh gohel','9585632548','vansh@gmail.com','Website','VRF Air Conditioning Systems','Lost',NULL,'2026-07-30 15:40:28',NULL,NULL,'2026-07-30 11:40:28','2026-07-30 18:37:45'),(9,NULL,3,'nikhil','7984753638','nikhil@gamil.com','Website - Contact Form','AC Repair Request','Lost',NULL,'2026-07-31 16:38:14','repering',NULL,'2026-07-30 14:38:14','2026-07-31 10:45:37'),(10,6,NULL,'abhira sarma','9510078654','abhira45@gmail.com','Website','VRF Air Conditioning Systems','Won',NULL,'2026-08-01 12:40:48',NULL,NULL,'2026-07-31 10:40:48','2026-08-05 10:09:29'),(11,7,NULL,'manoj','0999087890','manoj@gmail.com','Website','VRF Air Conditioning Systems','Contacted',NULL,'2026-08-01 12:52:24',NULL,NULL,'2026-07-31 10:52:24','2026-08-05 11:31:57'),(12,8,NULL,'vijay odedra','9510075279','vijay111@gmail.com','Website','VRF Air Conditioning Systems','Follow-up',NULL,'2026-08-06 11:30:06',NULL,NULL,'2026-08-05 09:30:06','2026-08-05 11:31:55'),(13,9,NULL,'vijay odedra','9510075279','vijay111@gmail.com','Website','VRF Air Conditioning Systems','Follow-up',NULL,'2026-08-06 12:08:04',NULL,NULL,'2026-08-05 10:08:04','2026-08-05 10:09:26'),(14,10,NULL,'vijay odedra','9510075279','vijay111@gmail.com','Website','VRF Air Conditioning Systems, HVAC Testing & Commissioning','Follow-up',NULL,'2026-08-06 12:20:18',NULL,NULL,'2026-08-05 10:20:18','2026-08-05 10:24:24'),(15,NULL,4,'vivek','9510469165','vkhokhar247@gmail.com','Website - Contact Form','AC Repair Request','Contacted',NULL,'2026-08-06 12:30:24','hello vijay',NULL,'2026-08-05 10:30:24','2026-08-05 11:31:52'),(16,11,NULL,'vansh','9870698754','vansh12@gmail.com','Website','VRF Air Conditioning Systems, HVAC Testing & Commissioning','Contacted',NULL,'2026-08-06 12:49:48',NULL,NULL,'2026-08-05 10:49:48','2026-08-05 11:31:50'),(17,12,NULL,'vansh','9870698754','vansh12@gmail.com','Website','VRF Air Conditioning Systems','Contacted',NULL,'2026-08-06 12:51:55',NULL,NULL,'2026-08-05 10:51:55','2026-08-05 11:31:46'),(18,13,NULL,'vansh','9870698754','vansh12@gmail.com','Website','VRF Air Conditioning Systems, Ductable Air Conditioning Systems','Contacted',NULL,'2026-08-06 13:03:13','hello',NULL,'2026-08-05 11:03:13','2026-08-05 11:31:43'),(19,14,NULL,'vansh','9870698754','vansh12@gmail.com','Website','VRF Air Conditioning Systems, HVAC Testing & Commissioning','Contacted',NULL,'2026-08-06 13:07:37','hello brother how can halp you',NULL,'2026-08-05 11:07:37','2026-08-05 11:31:41'),(20,15,NULL,'vansh','9870698754','vansh12@gmail.com','Website','VRF Air Conditioning Systems, Ductable Air Conditioning Systems','Contacted',NULL,'2026-08-06 13:25:26','hello',NULL,'2026-08-05 11:25:26','2026-08-05 11:26:04'),(21,16,NULL,'vansh','9870698754','vansh12@gmail.com','Website','VRF Air Conditioning Systems','Follow-up',NULL,'2026-08-06 13:31:00','j8chds8fjhds',NULL,'2026-08-05 11:31:00','2026-08-05 11:31:39'),(22,17,NULL,'vansh','9870698754','vansh12@gmail.com','Website','VRF Air Conditioning Systems','New',NULL,'2026-08-06 13:47:17','hello',NULL,'2026-08-05 11:47:17','2026-08-05 11:47:17'),(23,18,NULL,'vansh','9870698754','vansh12@gmail.com','Website','VRF Air Conditioning Systems','New',NULL,'2026-08-06 13:52:54','hello',NULL,'2026-08-05 11:52:54','2026-08-05 11:52:54'),(24,19,NULL,'vansh','9870698754','vansh12@gmail.com','Website','VRF Air Conditioning Systems','New',NULL,'2026-08-06 13:54:34','hello',NULL,'2026-08-05 11:54:34','2026-08-05 11:54:34');
/*!40000 ALTER TABLE `leads` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `payments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `invoice_id` int(11) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `payment_method` enum('cash','card','upi','bank_transfer','cheque','other') NOT NULL DEFAULT 'cash',
  `payment_reference` varchar(100) DEFAULT NULL,
  `payment_date` date NOT NULL,
  `recorded_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `invoice_id` (`invoice_id`),
  KEY `recorded_by` (`recorded_by`),
  CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE CASCADE,
  CONSTRAINT `payments_ibfk_2` FOREIGN KEY (`recorded_by`) REFERENCES `admins` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (2,2,5000.00,'cash','','2026-07-30',1,'2026-07-30 13:05:40');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_code` varchar(50) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `category` varchar(100) DEFAULT 'VRF Systems',
  `badge` varchar(100) DEFAULT NULL,
  `rating` decimal(3,2) DEFAULT 4.90,
  `reviews_count` int(11) DEFAULT 50,
  `image` longtext DEFAULT NULL,
  `pdf` longtext DEFAULT NULL,
  `price` decimal(12,2) DEFAULT NULL,
  `mrp` decimal(12,2) DEFAULT NULL,
  `discount` varchar(50) DEFAULT NULL,
  `theme_bg` varchar(100) DEFAULT 'theme-light-mint',
  `specs` longtext DEFAULT NULL,
  `features` longtext DEFAULT NULL,
  `description` text DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_products_category` (`category`),
  KEY `idx_products_active` (`is_active`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'PRD-VRF-01','Blue Star VRF V S Side Discharge VRF System','VRF Systems','SIDE DISCHARGE VRF',4.95,72,'/uploads/products/images/Blue Star VRF V S Side Discharge VRF System.jpeg','/uploads/products/pdfs/vrf-v-s.pdf',215000.00,250000.00,'14% OFF','theme-light-mint','{\"Capacity\":\"4 HP \\u2013 16 HP\",\"Compressor\":\"DC Inverter Compressor\",\"Max. Ambient\":\"Up to 56\\u00b0C\",\"Total Pipe Length\":\"Up to 300 m\",\"Height Difference\":\"Up to 50 m\",\"COP\":\"Up to 3.8\"}','[\"Compact side-discharge design for space saving\",\"Efficient DC inverter compressor with precise temperature control\",\"Supports multiple indoor unit configurations\",\"Heat Pump option for year-round operation\",\"Advanced Wi-Fi, BMS & home automation control\"]','Sleek and compact inverter VRF system designed for efficient cooling, flexible installation, and reliable performance in residential and commercial spaces.',1,'2026-10-16 15:57:31','2026-10-16 15:57:31'),(2,'PRD-VRF-02','Blue Star VRF V Plus Commercial System','VRF Systems','100% INVERTER TECH',4.98,95,'/uploads/products/images/Blue Star VRF V Plus Commercial System.jpg','/uploads/products/pdfs/VRF V Plus Catalogue.pdf',285000.00,330000.00,'14% OFF','theme-deep-teal','{\"Capacity\":\"Up to 112 HP Combinable\",\"Compressor\":\"Next-Gen DC Inverter Scroll\",\"Efficiency\":\"Industry Leading COP 4.6\",\"Operating Range\":\"-5\\u00b0C to 52\\u00b0C Ambient\"}','[\"High efficiency full-inverter commercial system\",\"Intelligent electronic expansion valve control\",\"Long piping design up to 1000m total equivalent\",\"Low noise operation with night quiet mode\",\"Centralized touch-screen and BMS integration\"]','Heavy-duty commercial VRF system designed for large commercial spaces, hotels, hospitals, and multi-story corporate towers.',1,'2026-10-16 15:57:31','2026-10-16 17:08:31'),(3,'PRD-CAS-01','Blue Star 4-Way Inverter Cassette AC','Cassette AC','360° SURROUND AIRFLOW',4.92,110,'/uploads/products/images/Blue Star 4-Way Inverter Cassette AC.png','/uploads/products/pdfs/BSL inverter-cassette.pdf',64990.00,79990.00,'18% OFF','theme-emerald-dark','{\"Capacity\":\"1.5 \\u2013 4.0 TR\",\"Compressor\":\"Inverter Rotary Compressor\",\"Refrigerant\":\"R-32 Eco\",\"Airflow\":\"360\\u00b0 Uniform Airflow\"}','[\"Elegant 4-Way Cassette Design\",\"Inverter Technology for Efficient Performance\",\"Super Silent BLDC Motor\",\"360\\u00b0 Airflow for Uniform Cooling\",\"Precise Temperature Control\",\"Fresh Air Intake Provision\",\"ON\\/OFF Timer & Self-Clean Technology\",\"Turbo Cool & Multi-Speed Airflow\"]','Elegant ceiling-mounted cassette AC designed to blend seamlessly with modern interiors while delivering efficient, uniform 360° cooling.',1,'2026-10-16 15:57:31','2026-10-16 17:21:55'),(4,'PRD-CAS-02','Blue Star One Way Cassette AC','Cassette AC','ONE WAY CASSETTE AC',4.94,64,'/uploads/products/images/Blue Star One Way Cassette AC.png','/uploads/products/pdfs/1 Way CAC.pdf',58500.00,69900.00,'16% OFF','theme-light-mint','{\"Capacity\":\"2 \\u2013 4 TR\",\"Type\":\"Inverter Cassette\",\"Refrigerant\":\"R-32\",\"Airflow\":\"4-Way Swing\"}','[\"Elegant & Compact Design\",\"Inverter Rotary Compressor\",\"Low Noise BLDC Motor\",\"Precise Temperature Control\",\"Turbo Cool\",\"Fresh Air Intake\",\"Blue Fin Protection\",\"Smart Control\",\"Self Clean Technology\"]','Elegant and compact inverter cassette AC designed for quiet, efficient and uniform cooling while blending seamlessly with modern interiors.',1,'2026-10-16 15:57:31','2026-10-16 17:21:55'),(5,'PRD-SPL-01','Blue Star Next-Gen Inverter Split AC','Split AC','5-IN-1 CONVERTIBLE',4.90,185,'/uploads/products/images/Blue Star Next-Gen Inverter Split AC.jpg','/uploads/products/pdfs/BSL Split RAC_Brochure_SS.pdf',37990.00,48990.00,'22% OFF','theme-deep-teal','{\"Capacity\":\"1.5 & 2.5 & 3 TR\",\"Technology\":\"Smart Inverter\",\"Refrigerant\":\"R-32 Eco\",\"Max Cooling\":\"Up to 56\\u00b0C Ambient\"}','[\"5-in-1 \\/ 6-in-1 Convertible Cooling\",\"100% Cooling Capacity at 43\\u00b0C\",\"Turbo Cool for Fast Cooling\",\"Smart Wi-Fi & Voice Control\",\"Precision Cooling Technology\",\"Anti-Virus & PM2.5 Filtration\",\"Self-Clean & Defrost Technology\",\"Nano BluProtect Anti-Corrosion Protection\"]','Next-gen inverter split AC delivering fast, efficient and precise cooling with advanced smart features and reliable high-temperature performance up to 56°C.',1,'2026-10-16 15:57:31','2026-10-16 17:21:55'),(6,'PRD-SPL-02','Blue Star Ducted And Packaged ACs','Split AC','COMMERCIAL G-SERIES',4.91,79,'/uploads/products/images/Blue Star G Series Commercial Split AC.jpg','/uploads/products/pdfs/BSL Tower ac commercial-g-series-ac.pdf',46500.00,56000.00,'17% OFF','theme-pure-white','{\"Capacity\":\"3.0 to 16.5 TR\",\"Compressor\":\"Heavy-Duty Scroll Compressor\",\"Air Throw\":\"Long Distance High Static Duct\",\"Condenser\":\"Hydrophilic Blue Fin Copper\"}','[\"Heavy-duty continuous cooling performance\",\"Robust scroll compressor built for commercial loads\",\"Microprocessor-based temperature governance\",\"Flexible return and supply air duct configurations\",\"Phase preventer and comprehensive electrical protections\"]','Commercial grade split and packaged ducted air conditioners engineered for gyms, retail showrooms, banquet halls, and open office spaces.',1,'2026-10-16 15:57:31','2026-10-16 17:21:55'),(7,'PRD-DUC-01','Blue Star Air Cooled Ducted Split AC','Ductable AC','COMMERCIAL DUCTABLE',4.93,54,'/uploads/products/images/Blue Star Air Cooled Ducted Split AC.jpg','/uploads/products/pdfs/Packaged & Ducted Catalogue.pdf',128000.00,155000.00,'17% OFF','theme-emerald-dark','{\"Capacity\":\"3.0 to 16.5 TR\",\"Static Pressure\":\"High External Static Pressure\",\"Refrigerant\":\"Eco-friendly R-410A\",\"Drive\":\"Direct \\/ Belt Drive Blower\"}','[\"Concealed ceiling mounting preserving architectural aesthetics\",\"Uniform duct airflow distribution across multi-room zones\",\"Low indoor noise profile with aerodynamically designed blower\",\"Wide operating voltage tolerance and safety cutoffs\",\"Easy filter slide-out and preventive maintenance access\"]','Concealed ceiling ducted HVAC solution delivering powerful uniform cooling across spacious architectural layouts without visible indoor machinery.',1,'2026-10-16 15:57:31','2026-10-16 17:21:55'),(8,'PRD-CHL-01','Blue Star High-Efficiency Air Cooled Screw Chiller','Chiller Systems','VFD SCREW CHILLER',4.97,38,'/uploads/products/images/Blue Star High-Efficiency Air Cooled Screw Chiller.avif','/uploads/products/pdfs/BSL screw-chiller.pdf',650000.00,780000.00,'16% OFF','theme-pure-white','{\"Capacity\":\"50 TR to 400 TR\",\"Compressor\":\"Semi-Hermetic Twin Screw\",\"Refrigerant\":\"R-134a Zero ODP\",\"Evaporator\":\"Flooded Shell & Tube Exchanger\"}','[\"Stepless capacity control from 25% to 100% with VFD\",\"Touchscreen PLC controller with Modbus\\/BACnet BMS output\",\"Microchannel condenser coils delivering high heat rejection\",\"High reliability with independent dual refrigeration circuits\",\"Certified AHRI performance compliance and low water head loss\"]','Industrial-grade central chilled water plant for hospitals, pharma cleanrooms, industrial processes, and large multi-story institutions.',1,'2026-10-16 15:57:31','2026-10-16 17:21:55');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_items`
--

DROP TABLE IF EXISTS `purchase_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `purchase_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `purchase_id` int(11) NOT NULL,
  `item_id` int(11) DEFAULT NULL,
  `product_code` varchar(100) DEFAULT NULL,
  `item_name` varchar(150) NOT NULL,
  `category` varchar(100) DEFAULT 'Spare Parts',
  `quantity` decimal(10,2) NOT NULL DEFAULT 1.00,
  `unit` varchar(30) DEFAULT 'pcs',
  `purchase_price` decimal(12,2) NOT NULL DEFAULT 0.00,
  `selling_price` decimal(12,2) NOT NULL DEFAULT 0.00,
  `min_stock_level` decimal(10,2) NOT NULL DEFAULT 5.00,
  `total_cost` decimal(12,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `purchase_id` (`purchase_id`),
  CONSTRAINT `purchase_items_ibfk_1` FOREIGN KEY (`purchase_id`) REFERENCES `purchases` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_items`
--

LOCK TABLES `purchase_items` WRITE;
/*!40000 ALTER TABLE `purchase_items` DISABLE KEYS */;
INSERT INTO `purchase_items` VALUES (1,1,2,NULL,'Copper Pipe 1/4 inch','Piping & Tubing',10.00,'meter',180.00,250.00,5.00,1800.00,'2026-07-30 15:23:50'),(2,1,3,NULL,'coper pipe 1/2','Spare Parts',20.00,'piece',240.00,240.00,5.00,4800.00,'2026-07-30 15:23:50'),(3,2,2,'PRD-AC-01','Copper Pipe 1/4 inch','Piping & Tubing',10.00,'pcs',180.00,250.00,5.00,1800.00,'2026-10-16 10:04:48');
/*!40000 ALTER TABLE `purchase_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchases`
--

DROP TABLE IF EXISTS `purchases`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `purchases` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `purchase_number` varchar(50) NOT NULL,
  `supplier_id` int(11) NOT NULL,
  `total_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `amount_paid` decimal(12,2) NOT NULL DEFAULT 0.00,
  `amount_due` decimal(12,2) NOT NULL DEFAULT 0.00,
  `payment_status` enum('paid','pending','partially_paid') NOT NULL DEFAULT 'pending',
  `payment_method` varchar(50) DEFAULT 'bank_transfer',
  `notes` text DEFAULT NULL,
  `purchase_date` date NOT NULL,
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `purchase_number` (`purchase_number`),
  KEY `supplier_id` (`supplier_id`),
  CONSTRAINT `purchases_ibfk_1` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchases`
--

LOCK TABLES `purchases` WRITE;
/*!40000 ALTER TABLE `purchases` DISABLE KEYS */;
INSERT INTO `purchases` VALUES (1,'PO-2026-000001',1,6600.00,6600.00,0.00,'paid','bank_transfer','','2026-07-30',1,'2026-07-30 15:23:50','2026-07-30 15:23:50'),(2,'PO-2026-000002',1,1800.00,1800.00,0.00,'paid','bank_transfer',NULL,'2026-10-16',1,'2026-10-16 10:04:48','2026-10-16 10:04:48');
/*!40000 ALTER TABLE `purchases` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `salary_slips`
--

DROP TABLE IF EXISTS `salary_slips`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `salary_slips` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `slip_number` varchar(50) DEFAULT NULL,
  `admin_id` int(11) NOT NULL,
  `slip_month` int(11) NOT NULL,
  `slip_year` int(11) NOT NULL,
  `basic_salary` decimal(12,2) NOT NULL,
  `allowances` decimal(12,2) NOT NULL DEFAULT 0.00,
  `bonus` decimal(12,2) DEFAULT 0.00,
  `deductions` decimal(12,2) NOT NULL DEFAULT 0.00,
  `advance_deduction` decimal(12,2) DEFAULT 0.00,
  `gross_salary` decimal(12,2) DEFAULT 0.00,
  `net_pay` decimal(12,2) NOT NULL,
  `amount_paid` decimal(12,2) DEFAULT 0.00,
  `amount_due` decimal(12,2) DEFAULT 0.00,
  `payment_status` enum('paid','pending','partially_paid') DEFAULT 'pending',
  `payment_date` date DEFAULT NULL,
  `payment_method` varchar(50) DEFAULT 'bank_transfer',
  `notes` text DEFAULT NULL,
  `days_present` int(11) NOT NULL DEFAULT 0,
  `days_absent` int(11) NOT NULL DEFAULT 0,
  `days_half` int(11) DEFAULT 0,
  `overtime_hours` decimal(5,2) DEFAULT 0.00,
  `overtime_pay` decimal(12,2) DEFAULT 0.00,
  `generated_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_salary_month` (`admin_id`,`slip_month`,`slip_year`),
  KEY `generated_by` (`generated_by`),
  CONSTRAINT `salary_slips_ibfk_1` FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`) ON DELETE CASCADE,
  CONSTRAINT `salary_slips_ibfk_2` FOREIGN KEY (`generated_by`) REFERENCES `admins` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `salary_slips`
--

LOCK TABLES `salary_slips` WRITE;
/*!40000 ALTER TABLE `salary_slips` DISABLE KEYS */;
INSERT INTO `salary_slips` VALUES (1,'SLIP-2026-06-001',3,6,2026,25000.00,2000.00,1000.00,0.00,0.00,28000.00,28000.00,28000.00,0.00,'paid','2026-07-30','cash','',0,0,0,0.00,0.00,1,'2026-07-30 17:55:44'),(2,'SLIP-2026-07-001',3,7,2026,25000.00,2000.00,1000.00,0.00,0.00,28000.00,28000.00,28000.00,0.00,'paid','2026-07-30','cash','',1,0,0,0.00,0.00,1,'2026-07-30 18:07:53'),(3,'SLIP-2026-07-002',2,7,2026,25000.00,2000.00,1000.00,500.00,0.00,28000.00,27500.00,27500.00,0.00,'paid','2026-07-31','bank_transfer','27500.00',1,0,0,0.00,0.00,1,'2026-07-31 10:46:19'),(4,'SLIP-2026-08-001',2,8,2026,25000.00,2000.00,1000.00,500.00,0.00,28000.00,27500.00,0.00,27500.00,'pending',NULL,'bank_transfer','',1,0,0,0.00,0.00,1,'2026-08-05 10:11:22');
/*!40000 ALTER TABLE `salary_slips` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `services` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `icon_key` varchar(50) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (1,'VRF Air Conditioning Systems','Variable Refrigerant Flow system installation and repair','vrf',1,'2026-07-30 09:55:26'),(2,'Ductable Air Conditioning Systems','Ducted central AC installation, service, and repair','ductable',1,'2026-07-30 09:55:26'),(3,'Package Air Conditioning Units','Package unit AC installation and maintenance','package',1,'2026-07-30 09:55:26'),(4,'HVAC Testing & Commissioning','Full HVAC system testing and commissioning services','hvac_testing',1,'2026-07-30 09:55:26');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stock_logs`
--

DROP TABLE IF EXISTS `stock_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `stock_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `item_id` int(11) NOT NULL,
  `change_type` enum('stock_in','stock_out','purchase_in','job_used') NOT NULL,
  `quantity` decimal(10,2) NOT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `recorded_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `item_id` (`item_id`),
  KEY `recorded_by` (`recorded_by`),
  CONSTRAINT `stock_logs_ibfk_1` FOREIGN KEY (`item_id`) REFERENCES `inventory_items` (`id`) ON DELETE CASCADE,
  CONSTRAINT `stock_logs_ibfk_2` FOREIGN KEY (`recorded_by`) REFERENCES `admins` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_logs`
--

LOCK TABLES `stock_logs` WRITE;
/*!40000 ALTER TABLE `stock_logs` DISABLE KEYS */;
INSERT INTO `stock_logs` VALUES (1,2,'purchase_in',10.00,'Stock Purchase (Copper Pipe 1/4 inch)',1,'2026-07-30 15:23:50'),(2,3,'purchase_in',20.00,'Stock Purchase (coper pipe 1/2)',1,'2026-07-30 15:23:50'),(3,2,'purchase_in',10.00,'Stock Purchase (Copper Pipe 1/4 inch)',1,'2026-10-16 10:04:48');
/*!40000 ALTER TABLE `stock_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `suppliers`
--

DROP TABLE IF EXISTS `suppliers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `suppliers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `supplier_name` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `company_name` varchar(150) DEFAULT NULL,
  `gstin` varchar(30) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `suppliers`
--

LOCK TABLES `suppliers` WRITE;
/*!40000 ALTER TABLE `suppliers` DISABLE KEYS */;
INSERT INTO `suppliers` VALUES (1,'ram','987585554','ram@gmail.com','TCS','45','rajkot','2026-07-30 15:15:49','2026-07-30 15:15:49');
/*!40000 ALTER TABLE `suppliers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `technicians`
--

DROP TABLE IF EXISTS `technicians`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `technicians` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `admin_id` int(11) NOT NULL,
  `specialization` varchar(150) DEFAULT NULL,
  `is_available` tinyint(1) NOT NULL DEFAULT 1,
  `current_status` enum('available','on_visit','off_duty') NOT NULL DEFAULT 'available',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `admin_id` (`admin_id`),
  KEY `idx_tech_availability` (`is_available`),
  CONSTRAINT `technicians_ibfk_1` FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technicians`
--

LOCK TABLES `technicians` WRITE;
/*!40000 ALTER TABLE `technicians` DISABLE KEYS */;
INSERT INTO `technicians` VALUES (1,2,'installtion',0,'on_visit','2026-07-30 10:40:07'),(2,4,'split AC',0,'on_visit','2026-10-16 10:04:31'),(3,5,'Split AC & Inverter',0,'on_visit','2026-10-16 10:04:41');
/*!40000 ALTER TABLE `technicians` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_name` varchar(100) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email_address` varchar(150) NOT NULL,
  `phone_number` varchar(20) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_token_expires_at` datetime DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_name` (`user_name`),
  UNIQUE KEY `email_address` (`email_address`),
  KEY `idx_users_email` (`email_address`),
  KEY `idx_users_phone` (`phone_number`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'rajesh_k','Rajesh Kumar','rajesh@gmail.com','9876543210','$2y$10$Q8Lo53BC4zj1OmbLEM3t1uVUYhN6KAm5yZkZRPVj.8NCl9EmAIH/q',NULL,NULL,1,'2026-07-30 10:33:12','2026-07-30 10:33:12'),(2,'vijay','odedra vijay','odedravijay2006@gmial.com','9876543210','$2y$10$0OLC0biWp1q18dvO2lJjFO.RGMzmoU1JY8J28YgG/s1b8Ts0SH5rG',NULL,NULL,1,'2026-07-30 10:35:06','2026-07-30 10:35:06'),(3,'ram','ram bhai','ram@gmail.com','910657896','$2y$10$E4fg0Hp6puILyaH9v72hnuNmS6IoBOwvbqVtLL23WsVpz9OEka0TG',NULL,NULL,1,'2026-07-30 11:21:08','2026-07-30 11:21:08'),(4,'harshil','harshil danidhariya','harshil@gmail.com','9563258474','$2y$10$coRj4tVk8X0fVdDAAnl5OOqPi3CQRR.4Itu6Y4kZWtspXdQJFRmxu',NULL,NULL,1,'2026-07-30 11:27:31','2026-07-30 11:27:31'),(5,'Vansh','Vansh gohel','vansh@gmail.com','9585632548','$2y$10$AbtpoHhvxMh/fNOGO.WXlOJt5aXYU/6CvyD7LuSGuLYQQ/0M5S.s.',NULL,NULL,1,'2026-07-30 11:38:40','2026-07-30 11:38:40'),(6,'nikhil','nikhil','nikhil@gamil.com','7984753638','$2y$10$15bxCGj.JGJOmkDG/N33Tu3j5FnARrAmyGzNIrm4WH/ljXK3AVcwS',NULL,NULL,1,'2026-07-30 14:40:38','2026-07-30 14:40:38'),(7,'vijay_odedra_999','vijay odedrs','vijay@gmail.com','9510075279','$2y$10$YEvv1exWhGIXOfIGi9Pjw.NYNi6aFskbuy/CBT8npP53WeFpLacs2',NULL,NULL,1,'2026-07-31 10:07:36','2026-07-31 10:07:36'),(8,'vijay_odedra_99','vijay odedra','vijay2005@gmail.com','9510075279','$2y$10$OdHGSJNLmoKNCjLlxDixxOe9WfrRn45t3hVp7MFU048xVJ4ZvTlKK',NULL,NULL,1,'2026-07-31 10:13:23','2026-07-31 10:13:23'),(9,'abhira','abhira sarma','abhira45@gmail.com','9510078654','$2y$10$asCemBFPDIymoT22YPeCNOm4XI5X39Y9A8SDUR4tC5iKUJjjr9UFe',NULL,NULL,1,'2026-07-31 10:35:16','2026-07-31 10:35:16'),(10,'manoj','manoj','manoj@gmail.com','0999087890','$2y$10$gSbf5Y7tLSQRhDke2zsje.5Tw4cCv/BLV5mEvURLFswF48KI54rAu',NULL,NULL,1,'2026-07-31 10:52:07','2026-07-31 10:52:07'),(11,'vansh gohal','vansh gohal','vansh11@gmail.com','88565896457','$2y$10$wOr0g2Fpz5./R0LlfbOk1e.f9rm8f83yQR9GWfUrZv/EP6/5HXqgC',NULL,NULL,1,'2026-07-31 12:03:44','2026-07-31 12:03:44'),(12,'vijay_odedra','vijay odedra','vija67@gmail.com','89006985764','$2y$10$oaA0ktkU6ncMeu1LhoxZ.ueL.wBWpSlnUe3ay5tZQZQe7p3JSZtfm',NULL,NULL,1,'2026-07-31 12:35:29','2026-07-31 12:35:29'),(13,'vijay_odedra_998','vijay odedra','vijay111@gmail.com','9510075279','$2y$10$XWPndkg2zoQuWr11RqxMW.WcN0WYor4KHY4UMKyPR.gqzaqcWf8v6',NULL,NULL,1,'2026-08-05 09:26:57','2026-08-05 09:26:57'),(14,'vansh_30','vansh','vansh12@gmail.com','9870698754','$2y$10$P9C1azQU4C3N9LzlJKBnOOzk0/bgvSVFVrxR0K3lKgi6Z95CQnKhS',NULL,NULL,1,'2026-08-05 10:48:40','2026-08-05 10:48:40');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

ALTER TABLE `users`
  ADD COLUMN IF NOT EXISTS `firebase_uid` varchar(128) DEFAULT NULL AFTER `email_address`,
  ADD COLUMN IF NOT EXISTS `avatar` varchar(2048) DEFAULT NULL AFTER `firebase_uid`,
  ADD UNIQUE INDEX IF NOT EXISTS `uq_users_firebase_uid` (`firebase_uid`);

--
-- Table structure for table `visits`
--

DROP TABLE IF EXISTS `visits`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `visits` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `booking_id` int(11) DEFAULT NULL,
  `lead_id` int(11) DEFAULT NULL,
  `technician_id` int(11) NOT NULL,
  `visit_date` date NOT NULL,
  `visit_time_slot` varchar(50) NOT NULL,
  `visit_status` enum('scheduled','in_progress','completed','cancelled','rescheduled') NOT NULL DEFAULT 'scheduled',
  `address` text DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `booking_id` (`booking_id`),
  KEY `lead_id` (`lead_id`),
  KEY `idx_visits_date` (`visit_date`),
  KEY `idx_visits_tech` (`technician_id`),
  CONSTRAINT `visits_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE SET NULL,
  CONSTRAINT `visits_ibfk_2` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE SET NULL,
  CONSTRAINT `visits_ibfk_3` FOREIGN KEY (`technician_id`) REFERENCES `admins` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `visits`
--

LOCK TABLES `visits` WRITE;
/*!40000 ALTER TABLE `visits` DISABLE KEYS */;
INSERT INTO `visits` VALUES (1,NULL,2,2,'2026-08-01','04:00 PM - 08:00 PM','scheduled','mujka rajkot','installtion','2026-07-30 11:51:40','2026-07-30 11:51:40'),(2,NULL,2,2,'2026-08-06','09:00 AM - 12:00 PM','scheduled','ac','','2026-08-05 10:23:28','2026-08-05 10:23:28'),(3,NULL,5,4,'2026-10-17','09:00 AM - 12:00 PM','scheduled','rajkot','','2026-10-16 10:08:11','2026-10-16 10:08:11'),(4,NULL,NULL,5,'2026-08-13','09:00 AM - 12:00 PM','scheduled','123 Test Street, Rajkot','Testing assignment modal','2026-10-16 10:19:20','2026-10-16 10:19:20');
/*!40000 ALTER TABLE `visits` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-10-16 17:26:33
