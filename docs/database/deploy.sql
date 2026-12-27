-- =========================================================
-- 课程小组任务协同平台 数据库设计（MySQL 8.0）
-- 字符集：utf8mb4  引擎：InnoDB
-- =========================================================
CREATE DATABASE IF NOT EXISTS `course_group_system`
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `course_group_system`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------- 用户与班级 -------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(32) NOT NULL,
  `account` VARCHAR(64) NOT NULL COMMENT '登录账号（工号/学号/管理员账号）',
  `password` VARCHAR(100) NOT NULL COMMENT 'bcrypt 密文',
  `name` VARCHAR(32) NOT NULL,
  `role` ENUM('admin','teacher','student') NOT NULL,
  `work_id` VARCHAR(32) DEFAULT NULL COMMENT '教师工号',
  `student_id` VARCHAR(32) DEFAULT NULL COMMENT '学号',
  `email` VARCHAR(64) DEFAULT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `department_id` VARCHAR(32) DEFAULT NULL COMMENT '所属学院ID（departments.id）',
  `department` VARCHAR(64) DEFAULT NULL COMMENT '学院名称（冗余展示字段，随学院改名同步）',
  `class_name` VARCHAR(64) DEFAULT NULL,
  `status` VARCHAR(8) NOT NULL DEFAULT '启用',
  `avatar` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_account` (`account`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表（管理员/教师/学生）';

CREATE TABLE IF NOT EXISTS `classes` (
  `id` VARCHAR(32) NOT NULL,
  `name` VARCHAR(64) NOT NULL,
  `major` VARCHAR(64) DEFAULT NULL,
  `grade` VARCHAR(16) DEFAULT NULL,
  `student_count` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='班级表';

-- ------------------------- 学期（教务处维护） -------------------------
CREATE TABLE IF NOT EXISTS `semesters` (
  `id` VARCHAR(32) NOT NULL,
  `name` VARCHAR(64) NOT NULL COMMENT '如 2026-2027学年第一学期',
  `academic_year` VARCHAR(16) DEFAULT NULL COMMENT '如 2026-2027',
  `term_no` INT NOT NULL DEFAULT 1 COMMENT '1=第一学期 2=第二学期',
  `start_date` VARCHAR(16) DEFAULT NULL,
  `end_date` VARCHAR(16) DEFAULT NULL,
  `enroll_start` VARCHAR(16) DEFAULT NULL COMMENT '选课开始日期',
  `enroll_end` VARCHAR(16) DEFAULT NULL COMMENT '选课结束日期',
  `status` VARCHAR(16) NOT NULL DEFAULT '未开始' COMMENT '未开始/选课中/进行中/已结束',
  `is_current` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否为当前学期',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学期表';

-- ------------------------- 学院（教务处维护） -------------------------
CREATE TABLE IF NOT EXISTS `departments` (
  `id` VARCHAR(32) NOT NULL,
  `name` VARCHAR(64) NOT NULL COMMENT '学院名称',
  `code` VARCHAR(32) DEFAULT NULL COMMENT '学院编码',
  `description` TEXT COMMENT '学院简介',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_department_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学院表';

-- ------------------------- 课程库（教务处维护） -------------------------
CREATE TABLE IF NOT EXISTS `course_catalog` (
  `id` VARCHAR(32) NOT NULL,
  `code` VARCHAR(32) NOT NULL COMMENT '课程代码',
  `name` VARCHAR(128) NOT NULL,
  `credits` DECIMAL(3,1) NOT NULL DEFAULT 3.0,
  `hours` INT NOT NULL DEFAULT 48,
  `category` VARCHAR(16) NOT NULL DEFAULT '必修' COMMENT '必修/选修/公共',
  `department_id` VARCHAR(32) DEFAULT NULL COMMENT '开课学院ID（departments.id）',
  `department` VARCHAR(64) DEFAULT NULL COMMENT '开课学院名称（冗余展示字段，随学院改名同步）',
  `description` TEXT,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_catalog_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='课程库表';

-- ------------------------- 教学班（开课记录） -------------------------
-- 说明：本系统 courses 表即“教学班”，由教务处从课程库开课、指定任课教师；
--      一个课程库课程在同一学期可开多个教学班（class_no 区分）。
CREATE TABLE IF NOT EXISTS `courses` (
  `id` VARCHAR(32) NOT NULL,
  `catalog_id` VARCHAR(32) DEFAULT NULL COMMENT '课程库ID',
  `semester_id` VARCHAR(32) DEFAULT NULL COMMENT '学期ID',
  `name` VARCHAR(128) NOT NULL,
  `code` VARCHAR(32) NOT NULL,
  `semester` VARCHAR(32) NOT NULL COMMENT '学期名称（冗余，便于展示）',
  `class_no` VARCHAR(16) NOT NULL DEFAULT '01' COMMENT '教学班号',
  `teacher_id` VARCHAR(32) NOT NULL,
  `teacher_name` VARCHAR(32) NOT NULL,
  `credits` DECIMAL(3,1) NOT NULL DEFAULT 3.0,
  `capacity` INT NOT NULL DEFAULT 60 COMMENT '容量',
  `students` INT NOT NULL DEFAULT 0 COMMENT '已选人数',
  `group_count` INT NOT NULL DEFAULT 0,
  `task_count` INT NOT NULL DEFAULT 0,
  `schedule` VARCHAR(64) DEFAULT NULL COMMENT '上课时间',
  `classroom` VARCHAR(64) DEFAULT NULL COMMENT '上课地点',
  `enroll_status` VARCHAR(16) NOT NULL DEFAULT '开放选课' COMMENT '开放选课/关闭选课',
  `status` VARCHAR(16) NOT NULL DEFAULT '未开课' COMMENT '未开课/进行中/已结课',
  `invite_code` VARCHAR(32) DEFAULT NULL,
  `description` TEXT,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_courses_teacher` (`teacher_id`),
  KEY `idx_courses_semester` (`semester_id`),
  KEY `idx_courses_catalog` (`catalog_id`),
  CONSTRAINT `fk_courses_teacher` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教学班表（开课记录）';

CREATE TABLE IF NOT EXISTS `enrollments` (
  `id` VARCHAR(32) NOT NULL,
  `course_id` VARCHAR(32) NOT NULL,
  `student_id` VARCHAR(32) NOT NULL,
  `student_name` VARCHAR(32) DEFAULT NULL,
  `class_name` VARCHAR(64) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_enroll` (`course_id`,`student_id`),
  CONSTRAINT `fk_enroll_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_enroll_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='选课关系表';

CREATE TABLE IF NOT EXISTS `chapters` (
  `id` VARCHAR(32) NOT NULL,
  `course_id` VARCHAR(32) NOT NULL,
  `title` VARCHAR(128) NOT NULL,
  `order_no` INT NOT NULL DEFAULT 1,
  `parent_id` VARCHAR(32) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_chapters_course` (`course_id`),
  CONSTRAINT `fk_chapters_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='课程章节表';

CREATE TABLE IF NOT EXISTS `resources` (
  `id` VARCHAR(32) NOT NULL,
  `course_id` VARCHAR(32) NOT NULL,
  `chapter_id` VARCHAR(32) DEFAULT NULL,
  `name` VARCHAR(128) NOT NULL,
  `type` VARCHAR(16) DEFAULT NULL,
  `size` VARCHAR(16) DEFAULT NULL,
  `url` VARCHAR(255) DEFAULT NULL,
  `uploader` VARCHAR(32) DEFAULT NULL,
  `upload_time` VARCHAR(32) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_resources_course` (`course_id`),
  CONSTRAINT `fk_resources_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='课程资料表';

-- ------------------------- 小组 -------------------------
CREATE TABLE IF NOT EXISTS `groups` (
  `id` VARCHAR(32) NOT NULL,
  `course_id` VARCHAR(32) NOT NULL,
  `name` VARCHAR(64) NOT NULL,
  `leader_id` VARCHAR(32) DEFAULT NULL,
  `leader_name` VARCHAR(32) DEFAULT NULL,
  `completion_rate` INT NOT NULL DEFAULT 0,
  `score` DECIMAL(5,2) DEFAULT NULL,
  `current_task` VARCHAR(128) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_groups_course` (`course_id`),
  CONSTRAINT `fk_groups_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='小组表';

CREATE TABLE IF NOT EXISTS `group_members` (
  `id` VARCHAR(32) NOT NULL,
  `group_id` VARCHAR(32) NOT NULL,
  `student_id` VARCHAR(32) NOT NULL,
  `name` VARCHAR(32) NOT NULL,
  `role` VARCHAR(16) NOT NULL DEFAULT '组员',
  `contribution` INT NOT NULL DEFAULT 0 COMMENT '贡献度（%）',
  `online` TINYINT(1) NOT NULL DEFAULT 0,
  `joined_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_gm_group` (`group_id`),
  CONSTRAINT `fk_gm_group` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_gm_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='小组成员表';

CREATE TABLE IF NOT EXISTS `group_messages` (
  `id` VARCHAR(32) NOT NULL,
  `group_id` VARCHAR(32) NOT NULL,
  `sender_id` VARCHAR(32) DEFAULT NULL,
  `sender` VARCHAR(32) NOT NULL,
  `content` TEXT NOT NULL,
  `time` VARCHAR(16) DEFAULT NULL,
  `is_self` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_msg_group` (`group_id`),
  CONSTRAINT `fk_msg_group` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='小组讨论消息表';

CREATE TABLE IF NOT EXISTS `group_commits` (
  `id` VARCHAR(32) NOT NULL,
  `group_id` VARCHAR(32) NOT NULL,
  `author` VARCHAR(32) DEFAULT NULL,
  `message` VARCHAR(255) DEFAULT NULL,
  `time` VARCHAR(32) DEFAULT NULL,
  `type` VARCHAR(16) DEFAULT NULL,
  `branch` VARCHAR(64) DEFAULT NULL,
  `status` VARCHAR(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_commit_group` (`group_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='小组协作提交记录表';

-- ------------------------- 任务 -------------------------
CREATE TABLE IF NOT EXISTS `tasks` (
  `id` VARCHAR(32) NOT NULL,
  `course_id` VARCHAR(32) NOT NULL,
  `name` VARCHAR(128) NOT NULL,
  `chapter` VARCHAR(64) DEFAULT NULL,
  `type` VARCHAR(16) DEFAULT NULL,
  `priority` VARCHAR(8) DEFAULT '中',
  `difficulty` VARCHAR(8) DEFAULT '中等',
  `deadline` VARCHAR(16) DEFAULT NULL,
  `start_date` VARCHAR(16) DEFAULT NULL,
  `status` VARCHAR(16) NOT NULL DEFAULT '未开始',
  `completion_rate` INT NOT NULL DEFAULT 0,
  `assignee` VARCHAR(64) DEFAULT NULL,
  `peer_review_open` TINYINT(1) NOT NULL DEFAULT 0,
  `description` TEXT,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tasks_course` (`course_id`),
  CONSTRAINT `fk_tasks_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务表（小组/个人/测验）';

CREATE TABLE IF NOT EXISTS `subtasks` (
  `id` VARCHAR(32) NOT NULL,
  `task_id` VARCHAR(32) NOT NULL,
  `group_id` VARCHAR(32) DEFAULT NULL,
  `group_name` VARCHAR(64) DEFAULT NULL,
  `name` VARCHAR(128) NOT NULL,
  `difficulty` VARCHAR(8) DEFAULT '中等',
  `assignee` VARCHAR(32) DEFAULT NULL,
  `status` VARCHAR(16) NOT NULL DEFAULT '未开始',
  `deadline` VARCHAR(16) DEFAULT NULL,
  `peer_review_open` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_subtasks_task` (`task_id`),
  KEY `idx_subtasks_group` (`group_id`),
  CONSTRAINT `fk_subtasks_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='子任务表';

CREATE TABLE IF NOT EXISTS `submissions` (
  `id` VARCHAR(32) NOT NULL,
  `subtask_id` VARCHAR(32) DEFAULT NULL,
  `task_id` VARCHAR(32) NOT NULL,
  `group_id` VARCHAR(32) DEFAULT NULL,
  `author` VARCHAR(32) NOT NULL,
  `time` VARCHAR(32) DEFAULT NULL,
  `content` TEXT,
  `status` VARCHAR(16) NOT NULL DEFAULT '待审核',
  `score` INT DEFAULT NULL,
  `feedback` TEXT,
  `files` JSON DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sub_task` (`task_id`),
  CONSTRAINT `fk_sub_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务提交表';

-- ------------------------- 互评 -------------------------
CREATE TABLE IF NOT EXISTS `peer_review_sessions` (
  `id` VARCHAR(32) NOT NULL,
  `task_id` VARCHAR(32) NOT NULL,
  `course_id` VARCHAR(32) NOT NULL,
  `title` VARCHAR(128) NOT NULL,
  `anonymous` TINYINT(1) NOT NULL DEFAULT 1,
  `comment_required` TINYINT(1) NOT NULL DEFAULT 0,
  `status` VARCHAR(16) NOT NULL DEFAULT '未开始',
  `start_at` VARCHAR(16) DEFAULT NULL,
  `end_at` VARCHAR(16) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_prs_task` (`task_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='互评活动表';

CREATE TABLE IF NOT EXISTS `peer_reviews` (
  `id` VARCHAR(32) NOT NULL,
  `session_id` VARCHAR(32) DEFAULT NULL,
  `task_id` VARCHAR(32) NOT NULL,
  `course_id` VARCHAR(32) DEFAULT NULL,
  `group_id` VARCHAR(32) DEFAULT NULL,
  `from_student` VARCHAR(32) NOT NULL,
  `to_student` VARCHAR(32) NOT NULL,
  `score` INT NOT NULL,
  `comment` TEXT,
  `anonymous` TINYINT(1) NOT NULL DEFAULT 1,
  `abnormal` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '异常互评标记（Z-Score）',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pr_session` (`session_id`),
  KEY `idx_pr_task` (`task_id`),
  CONSTRAINT `fk_pr_session` FOREIGN KEY (`session_id`) REFERENCES `peer_review_sessions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='互评记录表';

-- ------------------------- 课堂互动 -------------------------
CREATE TABLE IF NOT EXISTS `interactions` (
  `id` VARCHAR(32) NOT NULL,
  `course_id` VARCHAR(32) NOT NULL,
  `type` VARCHAR(16) NOT NULL,
  `group_name` VARCHAR(64) DEFAULT NULL,
  `student` VARCHAR(32) DEFAULT NULL,
  `result` VARCHAR(32) DEFAULT NULL,
  `score` INT NOT NULL DEFAULT 0,
  `time` VARCHAR(32) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ci_course` (`course_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='课堂互动记录表';

CREATE TABLE IF NOT EXISTS `grab_sessions` (
  `id` VARCHAR(32) NOT NULL,
  `course_id` VARCHAR(32) NOT NULL,
  `question_id` VARCHAR(32) DEFAULT NULL,
  `question` TEXT,
  `mode` VARCHAR(16) DEFAULT '抢答',
  `status` VARCHAR(16) NOT NULL DEFAULT '待开始',
  `winner` VARCHAR(32) DEFAULT NULL,
  `teacher` VARCHAR(32) DEFAULT NULL,
  `started_at` VARCHAR(32) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_grab_course` (`course_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='抢答会话表';

CREATE TABLE IF NOT EXISTS `announcements` (
  `id` VARCHAR(32) NOT NULL,
  `course_id` VARCHAR(32) NOT NULL,
  `title` VARCHAR(128) NOT NULL,
  `content` TEXT,
  `time` VARCHAR(32) DEFAULT NULL,
  `author` VARCHAR(32) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ann_course` (`course_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='课程公告表';

-- ------------------------- 评教 -------------------------
CREATE TABLE IF NOT EXISTS `eval_criteria` (
  `id` VARCHAR(32) NOT NULL,
  `name` VARCHAR(64) NOT NULL,
  `weight` INT NOT NULL DEFAULT 0,
  `description` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评教指标表';

CREATE TABLE IF NOT EXISTS `eval_periods` (
  `id` VARCHAR(32) NOT NULL,
  `start_date` VARCHAR(16) NOT NULL,
  `end_date` VARCHAR(16) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `anonymous_only` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评教周期表';

CREATE TABLE IF NOT EXISTS `evaluations` (
  `id` VARCHAR(32) NOT NULL,
  `course_id` VARCHAR(32) NOT NULL,
  `teacher_id` VARCHAR(32) NOT NULL,
  `student_id` VARCHAR(32) NOT NULL,
  `period_id` VARCHAR(32) DEFAULT NULL,
  `scores` JSON DEFAULT NULL COMMENT '各指标得分',
  `total_score` DECIMAL(5,2) DEFAULT NULL,
  `comment` TEXT,
  `anonymous` TINYINT(1) NOT NULL DEFAULT 1,
  `time` VARCHAR(32) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_eval_once` (`course_id`,`student_id`,`period_id`),
  KEY `idx_eval_teacher` (`teacher_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生评教表';

CREATE TABLE IF NOT EXISTS `complaints` (
  `id` VARCHAR(32) NOT NULL,
  `student_id` VARCHAR(32) NOT NULL,
  `student_name` VARCHAR(32) DEFAULT NULL,
  `course_id` VARCHAR(32) DEFAULT NULL,
  `teacher_id` VARCHAR(32) DEFAULT NULL,
  `teacher_name` VARCHAR(32) DEFAULT NULL,
  `content` TEXT NOT NULL,
  `status` VARCHAR(16) NOT NULL DEFAULT '待处理',
  `reply` TEXT,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教学投诉表';

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` VARCHAR(32) NOT NULL,
  `user_id` VARCHAR(32) NOT NULL,
  `title` VARCHAR(128) NOT NULL,
  `content` TEXT,
  `type` VARCHAR(16) DEFAULT '系统',
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notify_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息通知表';

CREATE TABLE IF NOT EXISTS `settings` (
  `id` VARCHAR(32) NOT NULL,
  `key` VARCHAR(32) NOT NULL,
  `value` JSON DEFAULT NULL,
  `updated_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_settings_key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

CREATE TABLE IF NOT EXISTS `teaching_evaluations` (
  `id` VARCHAR(32) NOT NULL,
  `course_id` VARCHAR(32) NOT NULL,
  `teacher_id` VARCHAR(32) NOT NULL,
  `score` DECIMAL(5,2) DEFAULT NULL,
  `comment` TEXT,
  `time` VARCHAR(32) DEFAULT NULL,
  `anonymous` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教学评价汇总表（教师查看）';

SET FOREIGN_KEY_CHECKS = 1;

-- ------------------------- 统计视图 -------------------------
CREATE OR REPLACE VIEW `v_course_stats` AS
SELECT
  c.`id` AS `course_id`,
  c.`name` AS `course_name`,
  c.`teacher_name`,
  COUNT(DISTINCT e.`student_id`) AS `student_total`,
  COUNT(DISTINCT g.`id`) AS `group_total`,
  COUNT(DISTINCT t.`id`) AS `task_total`,
  IFNULL(ROUND(AVG(t.`completion_rate`), 1), 0) AS `avg_completion`
FROM `courses` c
LEFT JOIN `enrollments` e ON e.`course_id` = c.`id`
LEFT JOIN `groups` g ON g.`course_id` = c.`id`
LEFT JOIN `tasks` t ON t.`course_id` = c.`id`
GROUP BY c.`id`, c.`name`, c.`teacher_name`;

CREATE OR REPLACE VIEW `v_group_progress` AS
SELECT
  g.`id` AS `group_id`,
  g.`course_id`,
  g.`name` AS `group_name`,
  COUNT(DISTINCT m.`student_id`) AS `member_total`,
  IFNULL(ROUND(AVG(m.`contribution`), 1), 0) AS `avg_contribution`,
  g.`completion_rate`,
  g.`score`
FROM `groups` g
LEFT JOIN `group_members` m ON m.`group_id` = g.`id`
GROUP BY g.`id`, g.`course_id`, g.`name`, g.`completion_rate`, g.`score`;

CREATE OR REPLACE VIEW `v_teaching_class_stats` AS
SELECT
  c.`id` AS `class_id`,
  c.`name` AS `course_name`,
  c.`class_no`,
  c.`teacher_name`,
  s.`name` AS `semester_name`,
  c.`capacity`,
  COUNT(DISTINCT e.`student_id`) AS `enrolled`,
  c.`status`,
  c.`enroll_status`
FROM `courses` c
LEFT JOIN `semesters` s ON s.`id` = c.`semester_id`
LEFT JOIN `enrollments` e ON e.`course_id` = c.`id`
GROUP BY c.`id`, c.`name`, c.`class_no`, c.`teacher_name`, s.`name`, c.`capacity`, c.`status`, c.`enroll_status`;

-- ------------------------- 初始化账号 -------------------------
-- 密码均为 123456（bcrypt），实际部署请执行 `npm run seed` 或修改密码

-- =========================================================
-- 增量升级（v1.3.0）：专业表 + 子任务模式/来源
-- 已存在列时 MySQL 会报错，可忽略；或用下方的 information_schema 判断脚本
-- =========================================================
ALTER TABLE `users` ADD COLUMN `major` VARCHAR(64) DEFAULT NULL COMMENT '专业';
ALTER TABLE `users` ADD COLUMN `grade` VARCHAR(16) DEFAULT NULL COMMENT '年级';
ALTER TABLE `tasks` ADD COLUMN `sub_task_mode` VARCHAR(16) DEFAULT 'leader' COMMENT '子任务模式：leader=组长自定义，fixed=固定下发';
ALTER TABLE `subtasks` ADD COLUMN `source` VARCHAR(16) DEFAULT 'group_local' COMMENT '子任务来源：teacher_ref=教师参考，group_local=小组自建，fixed_local=固定下发';

-- ------------------------- 专业表（学院下的二级组织） -------------------------
CREATE TABLE IF NOT EXISTS `majors` (
  `id` VARCHAR(32) NOT NULL,
  `department_id` VARCHAR(32) NOT NULL COMMENT '所属学院ID',
  `name` VARCHAR(64) NOT NULL COMMENT '专业名称',
  `code` VARCHAR(32) DEFAULT NULL COMMENT '专业编码',
  `description` TEXT COMMENT '专业简介',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_major_dept_name` (`department_id`, `name`),
  KEY `idx_major_dept` (`department_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='专业表';

-- 历史数据：从已有学生的（学院, 专业）组合自动建立专业档案
INSERT IGNORE INTO `majors` (`id`, `department_id`, `name`, `created_at`)
SELECT CONCAT('MJ', UPPER(SUBSTRING(REPLACE(UUID(), '-', ''), 1, 12))), `department_id`, `major`, NOW()
FROM `users`
WHERE `role` = 'student' AND `major` IS NOT NULL AND `major` <> ''
  AND `department_id` IS NOT NULL AND `department_id` <> ''
GROUP BY `department_id`, `major`;

-- 历史数据兜底：子任务来源 / 任务子任务模式
UPDATE `subtasks` SET `source` = 'group_local' WHERE `source` IS NULL OR `source` = '';
UPDATE `tasks` SET `sub_task_mode` = 'leader' WHERE `sub_task_mode` IS NULL OR `sub_task_mode` = '';
