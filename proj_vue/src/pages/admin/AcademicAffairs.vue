<template>
  <AdminLayout>
    <div class="space-y-5">
      <!-- 标题 -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h1 class="text-2xl font-bold text-foreground">教务管理</h1>
          <p class="text-muted-foreground text-sm mt-1">
            教务处统一维护：学期 → 课程库 → 教学班开课 → 学生课程分配 → 教师授课
          </p>
        </div>
        <button
          type="button"
          class="flex items-center gap-2 h-10 px-4 rounded-xl border border-border text-sm text-muted-foreground hover:bg-muted/50 transition-colors self-start"
          :disabled="loading"
          @click="loadAll"
        >
          <RefreshCw :size="15" :class="loading ? 'animate-spin' : ''" />刷新
        </button>
      </div>

      <!-- 流程概览 -->
      <div class="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div
          v-for="s in overview"
          :key="s.label"
          class="bg-white rounded-2xl border border-border p-4"
        >
          <div class="flex items-center gap-2 text-muted-foreground">
            <component :is="s.icon" :size="15" />
            <span class="text-xs">{{ s.label }}</span>
          </div>
          <div class="text-2xl font-bold text-foreground mt-2">{{ s.value }}</div>
          <div class="text-xs text-muted-foreground mt-0.5">{{ s.hint }}</div>
        </div>
      </div>

      <!-- 标签页 -->
      <div class="bg-white rounded-2xl border border-border p-1.5 flex gap-1 overflow-x-auto">
        <button
          v-for="t in tabs"
          :key="t.key"
          type="button"
          class="flex items-center gap-1.5 px-4 h-9 rounded-xl text-sm font-medium whitespace-nowrap transition-colors"
          :class="tab === t.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted/60'"
          @click="tab = t.key"
        >
          <component :is="t.icon" :size="15" />{{ t.label }}
        </button>
      </div>

      <!-- ================= 学院管理 ================= -->
      <div v-if="tab === 'departments'" class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-5 py-4 border-b border-border">
          <div>
            <h3 class="font-semibold text-foreground">学院管理</h3>
            <p class="text-xs text-muted-foreground mt-0.5">维护学院信息，并查看各学院的年级、课程与学生名单</p>
          </div>
          <button type="button"
            class="flex items-center gap-1.5 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 self-start"
            @click="openDeptCreate">
            <Plus :size="15" />新增学院
          </button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[860px]">
            <thead class="bg-muted/50">
              <tr>
                <th v-for="h in ['学院名称', '学院编码', '年级', '课程数', '学生数', '操作']" :key="h"
                  class="text-left px-5 h-11 text-muted-foreground text-xs font-medium whitespace-nowrap">{{ h }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr v-for="d in departmentRows" :key="d.id" class="hover:bg-muted/30">
                <td class="px-5 h-16 font-medium text-foreground whitespace-nowrap">{{ d.name }}</td>
                <td class="px-5 h-16 text-sm text-muted-foreground whitespace-nowrap">{{ d.code || '-' }}</td>
                <td class="px-5 h-16 whitespace-nowrap">
                  <div class="flex items-center gap-1 flex-wrap">
                    <span v-for="g in d.grades.slice(0, 3)" :key="g"
                      class="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">{{ g }}</span>
                    <span v-if="d.grades.length > 3" class="text-xs text-muted-foreground">+{{ d.grades.length - 3 }}</span>
                    <span v-if="!d.grades.length" class="text-xs text-muted-foreground">暂无</span>
                  </div>
                </td>
                <td class="px-5 h-16 text-sm text-foreground whitespace-nowrap">{{ d.courseCount }}</td>
                <td class="px-5 h-16 text-sm text-foreground whitespace-nowrap">{{ d.studentCount }}</td>
                <td class="px-5 h-16 whitespace-nowrap">
                  <div class="flex items-center gap-3">
                    <button type="button" class="flex items-center gap-1 text-primary text-sm hover:underline" @click="openDeptDetail(d)">
                      <Eye :size="13" />查看
                    </button>
                    <button type="button" class="flex items-center gap-1 text-indigo-600 text-sm hover:underline" @click="openMajorManage(d)">
                      <GraduationCap :size="13" />专业
                    </button>
                    <button type="button" class="flex items-center gap-1 text-muted-foreground text-sm hover:text-foreground" @click="openDeptEdit(d)">
                      <Edit2 :size="13" />编辑
                    </button>
                    <button type="button" class="flex items-center gap-1 text-red-500 text-sm hover:text-red-600" @click="removeDepartment(d)">
                      <Trash2 :size="13" />删除
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!departmentRows.length">
                <td colspan="6" class="px-5 py-10 text-center text-sm text-muted-foreground">暂无学院，请先新增学院</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ================= 学期管理 ================= -->
      <div v-if="tab === 'semester'" class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <h3 class="font-semibold text-foreground">学期管理</h3>
            <p class="text-xs text-muted-foreground mt-0.5">设置当前学期与选课时间窗口，教学班按学期组织</p>
          </div>
          <button type="button" class="flex items-center gap-1.5 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90" @click="openSemesterCreate">
            <Plus :size="15" />新增学期
          </button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[820px]">
            <thead class="bg-muted/50">
              <tr>
                <th v-for="h in ['学期名称', '学年 / 学期', '起止日期', '选课窗口', '状态', '当前学期', '操作']" :key="h"
                  class="text-left px-5 h-11 text-muted-foreground text-xs font-medium whitespace-nowrap">{{ h }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr v-for="s in semesterList" :key="s.id" class="hover:bg-muted/30">
                <td class="px-5 h-16 font-medium text-foreground whitespace-nowrap">{{ s.name }}</td>
                <td class="px-5 h-16 text-sm text-muted-foreground whitespace-nowrap">{{ s.academicYear || '-' }} · 第{{ s.termNo }}学期</td>
                <td class="px-5 h-16 text-sm text-muted-foreground whitespace-nowrap">{{ s.startDate || '-' }} ~ {{ s.endDate || '-' }}</td>
                <td class="px-5 h-16 text-sm text-muted-foreground whitespace-nowrap">{{ s.enrollStart || '-' }} ~ {{ s.enrollEnd || '-' }}</td>
                <td class="px-5 h-16 whitespace-nowrap">
                  <span class="text-xs px-2.5 py-1 rounded-full font-medium" :class="semesterStatusCls(s.status)">{{ s.status }}</span>
                </td>
                <td class="px-5 h-16 whitespace-nowrap">
                  <span v-if="Number(s.isCurrent) === 1" class="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">当前</span>
                  <button v-else type="button" class="text-xs text-primary hover:underline" @click="setCurrentSemester(s)">设为当前</button>
                </td>
                <td class="px-5 h-16 whitespace-nowrap">
                  <div class="flex items-center gap-3">
                    <button type="button" class="flex items-center gap-1 text-muted-foreground text-sm hover:text-foreground" @click="openSemesterEdit(s)">
                      <Edit2 :size="13" />编辑
                    </button>
                    <button type="button" class="flex items-center gap-1 text-red-500 text-sm hover:text-red-600" @click="removeSemester(s)">
                      <Trash2 :size="13" />删除
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!semesterList.length">
                <td colspan="7" class="px-5 py-10 text-center text-sm text-muted-foreground">暂无学期，请先新增学期</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ================= 课程库 ================= -->
      <div v-if="tab === 'catalog'" class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-5 py-4 border-b border-border">
          <div>
            <h3 class="font-semibold text-foreground">课程库</h3>
            <p class="text-xs text-muted-foreground mt-0.5">全校课程目录，开课前必须先进入课程库（支持 Excel 批量导入）</p>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <select v-model="catalogDept" class="h-9 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer">
              <option value="">全部学院</option>
              <option v-for="d in departmentList" :key="d.id" :value="d.id">{{ d.name }}</option>
            </select>
            <button type="button" class="flex items-center gap-1.5 h-9 px-4 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors" @click="downloadCatalogTemplate">
              <Download :size="15" />下载模板
            </button>
            <button type="button" class="flex items-center gap-1.5 h-9 px-4 border border-primary/40 text-primary rounded-xl text-sm font-medium hover:bg-primary/5 transition-colors" @click="triggerCatalogImport">
              <Upload :size="15" />Excel导入
            </button>
            <button type="button" class="flex items-center gap-1.5 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90" @click="openCatalogCreate">
              <Plus :size="15" />新增课程
            </button>
            <input ref="catalogImportRef" type="file" accept=".xlsx,.xls" class="hidden" @change="handleCatalogImport" />
          </div>
        </div>
        <p class="text-xs text-muted-foreground bg-muted/40 mx-5 mt-3 rounded-xl px-3 py-2">
          Excel 必填列：<span class="font-medium text-foreground">课程名称、开课学院</span>；选填：学分、学时、课程性质、课程简介。
          课程代码由系统自动生成；开课学院必须已在「学院管理」中存在。
        </p>
        <div v-if="catalogPreview.length" class="mx-5 mt-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div class="text-sm font-semibold text-emerald-800">解析结果（{{ catalogPreview.length }} 门）</div>
            <button type="button" class="text-emerald-600 hover:text-emerald-800" @click="catalogPreview = []"><X :size="16" /></button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full min-w-[520px] text-xs">
              <thead>
                <tr>
                  <th v-for="h in ['课程名称', '学分', '学时', '性质', '开课学院', '校验结果']" :key="h" class="text-left pr-4 pb-1.5 text-emerald-700 font-medium whitespace-nowrap">{{ h }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-emerald-100">
                <tr v-for="(c, i) in catalogPreview" :key="i" :class="c.reason ? 'bg-red-50/60' : ''">
                  <td class="pr-4 py-1.5 font-medium text-emerald-900 whitespace-nowrap">{{ c.name || '-' }}</td>
                  <td class="pr-4 py-1.5 text-emerald-700">{{ c.credits }}</td>
                  <td class="pr-4 py-1.5 text-emerald-700">{{ c.hours }}</td>
                  <td class="pr-4 py-1.5 text-emerald-700 whitespace-nowrap">{{ c.category }}</td>
                  <td class="pr-4 py-1.5 text-emerald-700 whitespace-nowrap">{{ c.department || '-' }}</td>
                  <td class="pr-4 py-1.5 whitespace-nowrap">
                    <span v-if="c.reason" class="text-red-600">{{ c.reason }}</span>
                    <span v-else class="text-emerald-600">校验通过</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="flex gap-2">
            <button
              type="button"
              class="h-8 px-4 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
              :disabled="!catalogValidCount"
              @click="confirmCatalogImport"
            >确认导入{{ catalogValidCount ? `（${catalogValidCount} 门）` : '' }}</button>
            <button type="button" class="h-8 px-4 border border-emerald-300 text-emerald-700 rounded-lg text-xs hover:bg-emerald-100" @click="catalogPreview = []">取消</button>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[760px]">
            <thead class="bg-muted/50">
              <tr>
                <th v-for="h in ['课程代码', '课程名称', '学分', '学时', '性质', '开课学院', '操作']" :key="h"
                  class="text-left px-5 h-11 text-muted-foreground text-xs font-medium whitespace-nowrap">{{ h }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr v-for="c in filteredCatalog" :key="c.id" class="hover:bg-muted/30">
                <td class="px-5 h-16 text-sm font-medium text-foreground whitespace-nowrap">{{ c.code }}</td>
                <td class="px-5 h-16 text-foreground whitespace-nowrap">{{ c.name }}</td>
                <td class="px-5 h-16 text-sm text-muted-foreground">{{ c.credits }}</td>
                <td class="px-5 h-16 text-sm text-muted-foreground">{{ c.hours }}</td>
                <td class="px-5 h-16 whitespace-nowrap">
                  <span class="text-xs px-2.5 py-1 rounded-full font-medium" :class="c.category === '必修' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'">{{ c.category }}</span>
                </td>
                <td class="px-5 h-16 text-sm text-muted-foreground whitespace-nowrap">{{ c.department || '-' }}</td>
                <td class="px-5 h-16 whitespace-nowrap">
                  <div class="flex items-center gap-3">
                    <button type="button" class="flex items-center gap-1 text-muted-foreground text-sm hover:text-foreground" @click="openCatalogEdit(c)">
                      <Edit2 :size="13" />编辑
                    </button>
                    <button type="button" class="flex items-center gap-1 text-red-500 text-sm hover:text-red-600" @click="removeCatalog(c)">
                      <Trash2 :size="13" />删除
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!catalogList.length">
                <td colspan="7" class="px-5 py-10 text-center text-sm text-muted-foreground">课程库为空</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ================= 教学班开课 ================= -->
      <div v-if="tab === 'classes'" class="space-y-4">
        <div class="bg-white rounded-2xl border border-border p-4 flex flex-col md:flex-row gap-3">
          <div class="relative flex-1">
            <Search :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input v-model="keyword" type="text" placeholder="搜索课程名称 / 代码 / 教师"
              class="w-full h-10 pl-9 pr-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary" />
          </div>
          <select v-model="classFilter" class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer">
            <option value="all">全部学期</option>
            <option v-for="s in semesterList" :key="s.id" :value="s.id">{{ s.name }}</option>
          </select>
          <button type="button" class="flex items-center gap-1.5 h-10 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 shrink-0" @click="openClassCreate">
            <Plus :size="15" />开课（新增教学班）
          </button>
        </div>

        <div class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full min-w-[980px]">
              <thead class="bg-muted/50">
                <tr>
                  <th v-for="h in ['教学班', '课程代码', '学期', '任课教师', '上课安排', '学生人数', '状态', '操作']" :key="h"
                    class="text-left px-5 h-11 text-muted-foreground text-xs font-medium whitespace-nowrap">{{ h }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border">
                <tr v-for="c in filteredClasses" :key="c.id" class="hover:bg-muted/30">
                  <td class="px-5 h-16 whitespace-nowrap">
                    <div class="font-medium text-foreground">{{ c.name }} {{ c.classNo }}班</div>
                    <div class="text-xs text-muted-foreground mt-0.5">{{ c.credits }} 学分 · 容量 {{ c.capacity }}</div>
                  </td>
                  <td class="px-5 h-16 text-sm text-muted-foreground whitespace-nowrap">{{ c.code }}</td>
                  <td class="px-5 h-16 text-sm text-muted-foreground whitespace-nowrap">{{ c.semester }}</td>
                  <td class="px-5 h-16 text-foreground text-sm whitespace-nowrap">{{ c.teacherName }}</td>
                  <td class="px-5 h-16 text-sm text-muted-foreground whitespace-nowrap">
                    <div>{{ c.schedule || '未排课' }}</div>
                    <div class="text-xs mt-0.5">{{ c.classroom || '-' }}</div>
                  </td>
                  <td class="px-5 h-16 text-sm whitespace-nowrap">
                    <span class="font-semibold text-foreground">{{ c.students }}</span>
                    <span class="text-muted-foreground"> / {{ c.capacity }}</span>
                  </td>
                  <td class="px-5 h-16 whitespace-nowrap">
                    <div class="flex flex-col gap-1 items-start">
                      <span class="text-xs px-2 py-0.5 rounded-full font-medium" :class="classStatusCls(c.status)">{{ c.status }}</span>
                      <span class="text-xs" :class="c.enrollStatus === '开放选课' ? 'text-emerald-600' : 'text-muted-foreground'">{{ c.enrollStatus }}</span>
                    </div>
                  </td>
                  <td class="px-5 h-16 whitespace-nowrap">
                    <div class="flex items-center gap-3">
                      <button type="button" class="text-primary text-sm hover:underline" @click="openRoster(c.id)">名单</button>
                      <button type="button" class="flex items-center gap-1 text-muted-foreground text-sm hover:text-foreground" @click="openClassEdit(c)">
                        <Edit2 :size="13" />编辑
                      </button>
                      <button type="button" class="flex items-center gap-1 text-red-500 text-sm hover:text-red-600" @click="removeClass(c)">
                        <Trash2 :size="13" />撤销
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="!filteredClasses.length">
                  <td colspan="8" class="px-5 py-10 text-center text-sm text-muted-foreground">暂无教学班，请从课程库开课</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- ================= 课程安排 ================= -->
      <div v-if="tab === 'roster'" class="space-y-4">
        <!-- 步骤 1：选择教学班 -->
        <div class="bg-white rounded-2xl border border-border p-4 space-y-3">
          <div class="flex items-center gap-2">
            <span class="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0">1</span>
            <h3 class="font-semibold text-foreground">选择要安排学生的教学班</h3>
          </div>
          <select v-model="rosterClassId" @change="loadRoster"
            class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer">
            <option value="">请选择教学班</option>
            <option v-for="c in classList" :key="c.id" :value="c.id">{{ c.name }} {{ c.classNo }}班 · {{ c.teacherName }} · {{ c.semester }}</option>
          </select>
          <p class="text-xs text-muted-foreground">
            <template v-if="rosterCourse">
              当前教学班：{{ rosterCourse.name }} {{ rosterCourse.classNo }}班 · {{ rosterCourse.teacherName }} · {{ rosterCourse.semester }} · 已有 <span class="font-semibold text-foreground">{{ rosterStudents.length }}</span> 人
            </template>
            <template v-else>请先在上方选择一个教学班，再选择导入方式。</template>
          </p>
        </div>

        <!-- 步骤 2：选择导入方式 -->
        <div class="bg-white rounded-2xl border border-border p-4 space-y-3">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0">2</span>
              <h3 class="font-semibold text-foreground">选择导入方式</h3>
            </div>
            <button type="button" class="flex items-center gap-1.5 h-9 px-3 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors self-start"
              @click="downloadRosterTemplate">
              <Download :size="14" />下载模板
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button v-for="m in [
                { key: 'class', label: '按行政班整班导入', desc: '一次导入一个行政班' },
                { key: 'excel', label: 'Excel 文件导入', desc: '按模板批量导入学号' },
                { key: 'text', label: '粘贴学号导入', desc: '少量学生手动填写' },
              ]" :key="m.key" type="button"
              class="text-left px-3 py-2.5 rounded-xl border transition-colors"
              :class="importMode === m.key ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'"
              @click="importMode = m.key">
              <div class="text-sm font-medium text-foreground">{{ m.label }}</div>
              <div class="text-xs text-muted-foreground mt-0.5">{{ m.desc }}</div>
            </button>
          </div>

          <!-- 按行政班整班导入 -->
          <div v-if="importMode === 'class'" class="flex flex-col md:flex-row gap-3">
            <select v-model="importClassName"
              class="flex-1 h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer">
              <option value="">请选择行政班</option>
              <option v-for="name in classNameOptions" :key="name" :value="name">{{ name }}（{{ classNameCount(name) }} 人）</option>
            </select>
            <button type="button" class="h-10 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 shrink-0"
              :disabled="!importClassName" @click="importByClass">
              导入该行政班
            </button>
          </div>

          <!-- Excel 导入 -->
          <div v-if="importMode === 'excel'" class="space-y-2">
            <input ref="rosterImportRef" type="file" accept=".xlsx,.xls" class="hidden" @change="handleRosterImport" />
            <button type="button"
              class="w-full flex items-center justify-center gap-2 h-11 border-2 border-dashed border-border rounded-xl text-sm text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
              @click="triggerRosterImport">
              <Upload :size="15" />{{ rosterExcelFileName || '点击上传 Excel（列名需包含「学号」）' }}
            </button>
            <div v-if="rosterExcelAccounts.length" class="flex flex-col sm:flex-row sm:items-center gap-2">
              <span class="text-xs text-emerald-600">已解析 {{ rosterExcelAccounts.length }} 个学号，可先核对再导入</span>
              <button type="button" class="h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 sm:ml-auto"
                @click="importRosterExcel">
                导入到教学班
              </button>
            </div>
          </div>

          <!-- 粘贴学号 -->
          <div v-if="importMode === 'text'" class="flex flex-col md:flex-row gap-3">
            <input v-model="importText" type="text" placeholder="输入学号，多个用逗号或空格分隔"
              class="flex-1 h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary" />
            <button type="button" class="h-10 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 shrink-0" @click="importStudents">
              导入学生
            </button>
          </div>
        </div>

        <!-- 步骤 3：当前名单 -->
        <div class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="flex items-center justify-between px-5 py-4 border-b border-border">
            <h3 class="font-semibold text-foreground">
              当前教学班名单
              <span class="text-sm font-normal text-muted-foreground ml-2">{{ rosterStudents.length }} 人</span>
            </h3>
            <span v-if="rosterCourse" class="text-xs text-muted-foreground">
              {{ rosterCourse.name }} {{ rosterCourse.classNo }}班 · {{ rosterCourse.teacherName }}
            </span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full min-w-[640px]">
              <thead class="bg-muted/50">
                <tr>
                  <th v-for="h in ['学号', '姓名', '行政班', '操作']" :key="h"
                    class="text-left px-5 h-11 text-muted-foreground text-xs font-medium whitespace-nowrap">{{ h }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border">
                <tr v-for="s in rosterStudents" :key="s.id" class="hover:bg-muted/30">
                  <td class="px-5 h-14 text-sm text-foreground whitespace-nowrap">{{ s.account }}</td>
                  <td class="px-5 h-14 text-sm text-foreground whitespace-nowrap">{{ s.name }}</td>
                  <td class="px-5 h-14 text-sm text-muted-foreground whitespace-nowrap">{{ s.className || '-' }}</td>
                  <td class="px-5 h-14 whitespace-nowrap">
                    <button type="button" class="text-red-500 text-sm hover:underline" @click="removeStudent(s)">移出</button>
                  </td>
                </tr>
                <tr v-if="!rosterStudents.length">
                  <td colspan="4" class="px-5 py-10 text-center text-sm text-muted-foreground">
                    {{ rosterClassId ? '该教学班暂无学生，请通过上方步骤导入' : '请先选择教学班' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 可选：批量给多个教学班分配 -->
        <div class="bg-white rounded-2xl border border-border overflow-hidden">
          <button type="button" class="w-full flex items-center justify-between gap-3 px-5 py-4 text-left"
            @click="showBatchAssign = !showBatchAssign">
            <span class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-muted text-muted-foreground text-xs font-bold flex items-center justify-center shrink-0">3</span>
              <span class="font-semibold text-foreground">批量给多个教学班分配</span>
              <span class="text-xs text-muted-foreground">（可选，适合新学期整班批量选课）</span>
            </span>
            <ChevronUp v-if="showBatchAssign" :size="16" class="text-muted-foreground shrink-0" />
            <ChevronDown v-else :size="16" class="text-muted-foreground shrink-0" />
          </button>
          <div v-if="showBatchAssign" class="px-4 pb-4 space-y-3">
            <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-1">
              <p class="text-xs text-muted-foreground">按行政班把学生一次性分配到多个教学班，学生端课程、任务与资料自动同步</p>
              <span class="text-xs text-muted-foreground">已勾选 {{ assignClassIds.length }} 个教学班</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              <select v-model="assignGrade" class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer">
                <option value="">全部年级</option>
                <option v-for="g in gradeOptions" :key="g" :value="g">{{ g }}</option>
              </select>
              <select v-model="assignDept" class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer">
                <option value="">全部学院</option>
                <option v-for="d in deptOptions" :key="d.id" :value="d.id">{{ d.name }}</option>
              </select>
              <select v-model="assignClassName" class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer">
                <option value="">全部行政班</option>
                <option v-for="name in assignClassOptions" :key="name" :value="name">{{ name }}（{{ classNameCount(name) }} 人）</option>
              </select>
              <input v-model="assignText" type="text" placeholder="或输入学号，多个用逗号分隔"
                class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary" />
              <button type="button" class="h-10 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90"
                :disabled="assigning" @click="batchAssign">
                {{ assigning ? '分配中...' : `批量分配（${assignTargets.length} 人）` }}
              </button>
            </div>
            <div class="border border-border rounded-xl max-h-60 overflow-y-auto divide-y divide-border">
              <label v-for="c in classList" :key="c.id"
                class="flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-muted/40 cursor-pointer">
                <input v-model="assignClassIds" type="checkbox" :value="c.id" class="w-4 h-4 accent-[var(--primary)]" />
                <span class="font-medium text-foreground whitespace-nowrap">{{ c.name }} {{ c.classNo }}班</span>
                <span class="text-xs text-muted-foreground truncate">{{ c.teacherName }} · {{ c.semester }} · 已有 {{ c.students }} 人</span>
              </label>
              <p v-if="!classList.length" class="px-3 py-6 text-center text-sm text-muted-foreground">暂无教学班，请先开课</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ================= 学期弹窗 ================= -->
    <div v-if="semesterModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="semesterModal = false" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-xl max-h-[90dvh] overflow-y-auto p-6">
        <div class="flex items-center justify-between mb-5">
          <h3 class="text-lg font-bold text-foreground">{{ semesterMode === 'create' ? '新增学期' : '编辑学期' }}</h3>
          <button type="button" class="text-muted-foreground hover:text-foreground" @click="semesterModal = false"><X :size="20" /></button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-foreground mb-1.5">学期名称 <span class="text-red-500">*</span></label>
            <input v-model="semesterForm.name" type="text" placeholder="例如：2026-2027学年第一学期" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">学年</label>
            <input v-model="semesterForm.academicYear" type="text" placeholder="2026-2027" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">学期序号</label>
            <select v-model.number="semesterForm.termNo" :class="inputCls">
              <option :value="1">第一学期</option>
              <option :value="2">第二学期</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">开始日期</label>
            <input v-model="semesterForm.startDate" type="date" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">结束日期</label>
            <input v-model="semesterForm.endDate" type="date" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">选课开始</label>
            <input v-model="semesterForm.enrollStart" type="date" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">选课结束</label>
            <input v-model="semesterForm.enrollEnd" type="date" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">状态</label>
            <select v-model="semesterForm.status" :class="inputCls">
              <option v-for="s in SEMESTER_STATUS" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div class="flex items-center gap-2 pt-6">
            <input id="isCurrent" v-model="semesterForm.isCurrent" type="checkbox" class="w-4 h-4 accent-[var(--primary)]" />
            <label for="isCurrent" class="text-sm text-foreground cursor-pointer">设为当前学期</label>
          </div>
        </div>
        <div class="flex gap-3 mt-5">
          <button type="button" class="flex-1 h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90" @click="saveSemester">保存</button>
          <button type="button" class="flex-1 h-11 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50" @click="semesterModal = false">取消</button>
        </div>
      </div>
    </div>

    <!-- ================= 课程库弹窗 ================= -->
    <div v-if="catalogModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="catalogModal = false" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-xl max-h-[90dvh] overflow-y-auto p-6">
        <div class="flex items-center justify-between mb-5">
          <h3 class="text-lg font-bold text-foreground">{{ catalogMode === 'create' ? '新增课程' : '编辑课程' }}</h3>
          <button type="button" class="text-muted-foreground hover:text-foreground" @click="catalogModal = false"><X :size="20" /></button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">课程代码 <span class="text-red-500">*</span></label>
            <input v-model="catalogForm.code" type="text" placeholder="如 CS201" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">课程名称 <span class="text-red-500">*</span></label>
            <input v-model="catalogForm.name" type="text" placeholder="如 数据结构与算法" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">学分</label>
            <input v-model.number="catalogForm.credits" type="number" min="0.5" step="0.5" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">学时</label>
            <input v-model.number="catalogForm.hours" type="number" min="8" step="8" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">课程性质</label>
            <select v-model="catalogForm.category" :class="inputCls">
              <option value="必修">必修</option>
              <option value="选修">选修</option>
              <option value="公共">公共</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">开课学院 <span class="text-red-500">*</span></label>
            <select v-model="catalogForm.departmentId" :class="inputCls">
              <option value="">请选择学院</option>
              <option v-for="d in departmentList" :key="d.id" :value="d.id">{{ d.name }}</option>
            </select>
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-foreground mb-1.5">课程简介</label>
            <textarea v-model="catalogForm.description" rows="3" :class="[inputCls, 'resize-none py-2.5']" />
          </div>
        </div>
        <div class="flex gap-3 mt-5">
          <button type="button" class="flex-1 h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90" @click="saveCatalog">保存</button>
          <button type="button" class="flex-1 h-11 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50" @click="catalogModal = false">取消</button>
        </div>
      </div>
    </div>

    <!-- ================= 教学班弹窗 ================= -->
    <div v-if="classModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="classModal = false" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto p-6">
        <div class="flex items-center justify-between mb-5">
          <h3 class="text-lg font-bold text-foreground">{{ classMode === 'create' ? '开课（新增教学班）' : '编辑教学班' }}</h3>
          <button type="button" class="text-muted-foreground hover:text-foreground" @click="classModal = false"><X :size="20" /></button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-foreground mb-1.5">课程（课程库） <span class="text-red-500">*</span></label>
            <select v-model="classForm.catalogId" :class="inputCls" :disabled="classMode === 'edit'">
              <option value="">请选择课程</option>
              <option v-for="c in catalogList" :key="c.id" :value="c.id">{{ c.code }} · {{ c.name }}（{{ c.credits }}学分）</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">学期 <span class="text-red-500">*</span></label>
            <select v-model="classForm.semesterId" :class="inputCls">
              <option value="">请选择学期</option>
              <option v-for="s in semesterList" :key="s.id" :value="s.id">{{ s.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">
              任课教师 <span class="text-red-500">*</span>
              <span v-if="selectedCatalogDept" class="text-xs font-normal text-muted-foreground">（课程学院：{{ selectedCatalogDept }}）</span>
            </label>
            <select v-model="classForm.teacherId" :class="inputCls">
              <option value="">请选择教师</option>
              <option v-for="t in teacherList" :key="t.id" :value="t.id">{{ t.name }}（{{ t.department || '未分配学院' }}）</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">教学班号</label>
            <input v-model="classForm.classNo" type="text" placeholder="01" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">容量</label>
            <input v-model.number="classForm.capacity" type="number" min="1" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">上课时间</label>
            <input v-model="classForm.schedule" type="text" placeholder="如 周一第1-2节" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">上课地点</label>
            <input v-model="classForm.classroom" type="text" placeholder="如 主楼A301" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">教学班状态</label>
            <select v-model="classForm.status" :class="inputCls">
              <option v-for="s in CLASS_STATUS" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">选课状态</label>
            <select v-model="classForm.enrollStatus" :class="inputCls">
              <option value="开放选课">开放选课</option>
              <option value="关闭选课">关闭选课</option>
            </select>
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-foreground mb-1.5">教学班说明</label>
            <textarea v-model="classForm.description" rows="2" :class="[inputCls, 'resize-none py-2.5']" />
          </div>
        </div>
        <div class="flex gap-3 mt-5">
          <button type="button" class="flex-1 h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90" @click="saveClass">
            {{ classMode === 'create' ? '确认开课' : '保存修改' }}
          </button>
          <button type="button" class="flex-1 h-11 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50" @click="classModal = false">取消</button>
        </div>
      </div>
    </div>
    <!-- ================= 学院弹窗 ================= -->
    <div v-if="deptModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="deptModal = false" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-lg max-h-[90dvh] overflow-y-auto p-6">
        <div class="flex items-center justify-between mb-5">
          <h3 class="text-lg font-bold text-foreground">{{ deptMode === 'create' ? '新增学院' : '编辑学院' }}</h3>
          <button type="button" class="text-muted-foreground hover:text-foreground" @click="deptModal = false"><X :size="20" /></button>
        </div>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">学院名称 <span class="text-red-500">*</span></label>
            <input v-model="deptForm.name" type="text" placeholder="例如：计算机学院" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">学院编码</label>
            <input v-model="deptForm.code" type="text" placeholder="例如：CS" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">学院简介</label>
            <textarea v-model="deptForm.description" rows="3" :class="[inputCls, 'resize-none py-2.5']" />
          </div>
          <p class="text-xs text-muted-foreground">
            修改学院名称时，系统会同步更新该学院下学生、教师与课程库中的学院字段。
          </p>
        </div>
        <div class="flex gap-3 mt-5">
          <button type="button" class="flex-1 h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90" @click="saveDepartment">保存</button>
          <button type="button" class="flex-1 h-11 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50" @click="deptModal = false">取消</button>
        </div>
      </div>
    </div>

    <!-- ================= 专业管理弹窗 ================= -->
    <div v-if="majorModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="majorModal = false" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-xl max-h-[90dvh] overflow-y-auto p-6 space-y-4">
        <div class="flex items-start justify-between">
          <div>
            <h3 class="text-lg font-bold text-foreground flex items-center gap-2">
              <GraduationCap :size="18" class="text-indigo-600" />专业管理
            </h3>
            <p class="text-xs text-muted-foreground mt-0.5">
              {{ majorDept?.name }} · 共 {{ majorList.length }} 个专业
            </p>
          </div>
          <button type="button" class="text-muted-foreground hover:text-foreground" @click="majorModal = false"><X :size="20" /></button>
        </div>

        <!-- 专业列表 -->
        <div class="border border-border rounded-xl divide-y divide-border overflow-hidden">
          <div v-for="m in majorList" :key="m.id" class="flex items-center gap-3 px-4 py-2.5">
            <div class="flex-1 min-w-0">
              <div class="text-sm font-medium text-foreground truncate">{{ m.name }}</div>
              <div class="text-xs text-muted-foreground">{{ m.code ? `编码 ${m.code}` : '未设置编码' }}</div>
            </div>
            <button type="button" class="text-muted-foreground hover:text-foreground" @click="openMajorEdit(m)">
              <Edit2 :size="14" />
            </button>
            <button type="button" class="text-red-500 hover:text-red-600" @click="removeMajor(m)">
              <Trash2 :size="14" />
            </button>
          </div>
          <div v-if="!majorList.length" class="px-4 py-8 text-center text-sm text-muted-foreground">
            该学院暂无专业，请在下方新增
          </div>
        </div>

        <!-- 新增 / 编辑 -->
        <div class="bg-muted/30 border border-border rounded-xl p-4 space-y-3">
          <div class="text-sm font-semibold text-foreground">{{ majorForm.id ? '编辑专业' : '新增专业' }}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input v-model="majorForm.name" type="text" placeholder="专业名称，如：软件工程" :class="inputCls" />
            <input v-model="majorForm.code" type="text" placeholder="专业编码（选填）" :class="inputCls" />
          </div>
          <textarea v-model="majorForm.description" rows="2" placeholder="专业简介（选填）" :class="[inputCls, 'resize-none py-2.5']" />
          <div class="flex gap-2">
            <button type="button" class="h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-50" :disabled="majorSaving" @click="saveMajor">
              {{ majorForm.id ? '保存修改' : '添加专业' }}
            </button>
            <button v-if="majorForm.id" type="button" class="h-9 px-4 border border-border rounded-xl text-sm hover:bg-muted/50" @click="resetMajorForm">取消编辑</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ================= 学院详情 ================= -->
    <div v-if="deptDetail" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="deptDetail = null" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-3xl max-h-[90dvh] overflow-y-auto p-6 space-y-5">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 class="text-lg font-bold text-foreground flex items-center gap-2">
              <Building2 :size="18" class="text-primary shrink-0" />{{ deptDetail.name }}
            </h3>
            <p class="text-xs text-muted-foreground mt-1">
              {{ deptDetail.code ? `编码 ${deptDetail.code} · ` : '' }}{{ deptDetail.description || '暂无学院简介' }}
            </p>
          </div>
          <button type="button" class="text-muted-foreground hover:text-foreground shrink-0" @click="deptDetail = null"><X :size="20" /></button>
        </div>

        <div class="grid grid-cols-3 gap-3">
          <div class="bg-muted/40 rounded-xl p-3">
            <div class="text-xs text-muted-foreground">学生</div>
            <div class="text-xl font-bold text-foreground mt-1">{{ deptDetail.students.length }}</div>
          </div>
          <div class="bg-muted/40 rounded-xl p-3">
            <div class="text-xs text-muted-foreground">课程</div>
            <div class="text-xl font-bold text-foreground mt-1">{{ deptDetail.courses.length }}</div>
          </div>
          <div class="bg-muted/40 rounded-xl p-3">
            <div class="text-xs text-muted-foreground">年级</div>
            <div class="text-xl font-bold text-foreground mt-1">{{ deptDetail.grades.length }}</div>
          </div>
        </div>

        <!-- 年级分布 -->
        <div>
          <div class="flex items-center gap-1.5 text-sm font-semibold text-foreground mb-2">
            <GraduationCap :size="14" class="text-primary" />年级分布
          </div>
          <div v-if="deptDetail.grades.length" class="flex flex-wrap gap-2">
            <span v-for="g in deptDetail.grades" :key="g.grade"
              class="text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-medium">
              {{ g.grade }} · {{ g.count }} 人
            </span>
          </div>
          <p v-else class="text-xs text-muted-foreground">该学院暂无学生年级信息</p>
        </div>

        <!-- 开设课程 -->
        <div>
          <div class="flex items-center gap-1.5 text-sm font-semibold text-foreground mb-2">
            <BookOpen :size="14" class="text-primary" />开设课程
          </div>
          <div v-if="deptDetail.courses.length" class="border border-border rounded-xl overflow-hidden">
            <table class="w-full text-sm">
              <thead class="bg-muted/50">
                <tr>
                  <th v-for="h in ['课程代码', '课程名称', '学分', '性质', '教学班']" :key="h"
                    class="text-left px-3 h-9 text-xs text-muted-foreground font-medium whitespace-nowrap">{{ h }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border">
                <tr v-for="c in deptDetail.courses" :key="c.id">
                  <td class="px-3 py-2 text-muted-foreground whitespace-nowrap">{{ c.code }}</td>
                  <td class="px-3 py-2 text-foreground whitespace-nowrap">{{ c.name }}</td>
                  <td class="px-3 py-2 text-muted-foreground">{{ c.credits }}</td>
                  <td class="px-3 py-2 text-muted-foreground whitespace-nowrap">{{ c.category }}</td>
                  <td class="px-3 py-2 text-muted-foreground">{{ c.classCount }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="text-xs text-muted-foreground">该学院暂无课程</p>
        </div>

        <!-- 学生名单 -->
        <div>
          <div class="flex items-center gap-1.5 text-sm font-semibold text-foreground mb-2">
            <Users :size="14" class="text-primary" />学生名单
          </div>
          <div v-if="deptDetail.students.length" class="border border-border rounded-xl overflow-hidden max-h-72 overflow-y-auto">
            <table class="w-full text-sm">
              <thead class="bg-muted/50 sticky top-0">
                <tr>
                  <th v-for="h in ['学号', '姓名', '年级', '行政班']" :key="h"
                    class="text-left px-3 h-9 text-xs text-muted-foreground font-medium whitespace-nowrap">{{ h }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border">
                <tr v-for="s in deptDetail.students" :key="s.id">
                  <td class="px-3 py-2 text-foreground whitespace-nowrap">{{ s.account }}</td>
                  <td class="px-3 py-2 text-foreground whitespace-nowrap">{{ s.name }}</td>
                  <td class="px-3 py-2 text-muted-foreground whitespace-nowrap">{{ s.grade }}</td>
                  <td class="px-3 py-2 text-muted-foreground whitespace-nowrap">{{ s.className || '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="text-xs text-muted-foreground">该学院暂无学生</p>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import AdminLayout from '@/components/layouts/AdminLayout.vue';
import http from '@/services/http';
import { refreshAppData } from '@/data/appData';
import { useDebounce } from '@/composables/useDebounce';
import { readExcelRows, pickCell, downloadExcelTemplate } from '@/utils/excel';
import { confirmAction } from '@/services/confirm';
import { toast } from 'vue-sonner';
import {
  School, CalendarRange, BookOpen, Users, Plus, Edit2, Trash2, X, Search,
  RefreshCw, ClipboardList, Download, Upload, Building2, GraduationCap, Eye, ChevronDown, ChevronUp,
} from 'lucide-vue-next';

const SEMESTER_STATUS = ['未开始', '选课中', '进行中', '已结束'];
const CLASS_STATUS = ['未开课', '进行中', '已结课'];
const inputCls = 'w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors';

const tabs = [
  { key: 'semester', label: '学期管理', icon: CalendarRange },
  { key: 'departments', label: '学院管理', icon: Building2 },
  { key: 'catalog', label: '课程库', icon: BookOpen },
  { key: 'classes', label: '教学班开课', icon: School },
  { key: 'roster', label: '课程安排', icon: ClipboardList },
];
const tab = ref('semester');
const loading = ref(false);

const semesterList = ref([]);
const catalogList = ref([]);
const classList = ref([]);
const teacherList = ref([]);
const departmentList = ref([]);

const classFilter = ref('all');
const keyword = ref('');
const debouncedKeyword = useDebounce(keyword, 250);

const rosterClassId = ref('');
const rosterStudents = ref([]);
const importText = ref('');
const importMode = ref('class');
const rosterImportRef = ref(null);
const rosterExcelAccounts = ref([]);
const rosterExcelFileName = ref('');
const showBatchAssign = ref(false);

const studentList = ref([]);
const assignClassIds = ref([]);
const assignClassName = ref('');
const assignText = ref('');
const assignGrade = ref('');
const assignDept = ref('');
const assigning = ref(false);
const importClassName = ref('');

/** 2023001 → 2023级 */
function gradeOf(s) {
  if (s.grade) return s.grade;
  const m = /^(\d{4})/.exec(String(s.account || s.studentId || ''));
  return m ? `${m[1]}级` : '';
}

const gradeOptions = computed(() => {
  return [...new Set(studentList.value.map((s) => gradeOf(s)).filter(Boolean))].sort().reverse();
});
const deptOptions = computed(() => {
  if (departmentList.value.length) {
    return departmentList.value.map((d) => ({ id: d.id, name: d.name }));
  }
  // 学院表尚未建立时的历史兜底：用名称作为临时 ID，保证筛选仍可用
  return [...new Set(studentList.value.map((s) => s.department).filter(Boolean))]
    .sort()
    .map((name) => ({ id: name, name }));
});

function deptIdOf(row) {
  return row.departmentId
    || departmentList.value.find((d) => d.name === row.department)?.id
    || row.department
    || '';
}

function matchFilters(s) {
  if (assignGrade.value && gradeOf(s) !== assignGrade.value) return false;
  if (assignDept.value && deptIdOf(s) !== assignDept.value) return false;
  return true;
}

const assignClassOptions = computed(() => {
  return [...new Set(studentList.value.filter(matchFilters).map((s) => s.className).filter(Boolean))].sort();
});

const assignTargets = computed(() => {
  return studentList.value.filter((s) => {
    if (!matchFilters(s)) return false;
    if (assignClassName.value && s.className !== assignClassName.value) return false;
    return true;
  });
});

const classNameOptions = computed(() => {
  return [...new Set(studentList.value.map((s) => s.className).filter(Boolean))].sort();
});
function classNameCount(name) {
  return studentList.value.filter((s) => s.className === name).length;
}

/* ---------------- 学院管理 ---------------- */
const deptModal = ref(false);
const deptMode = ref('create');
const deptDetail = ref(null);
const deptForm = reactive({ id: '', name: '', code: '', description: '' });

function studentsOfDept(deptId) {
  return studentList.value.filter((s) => deptIdOf(s) === deptId);
}
function catalogOfDept(deptId) {
  return catalogList.value.filter((c) => deptIdOf(c) === deptId);
}
function classesOfDept(deptId) {
  const ids = new Set(catalogOfDept(deptId).map((c) => c.id));
  return classList.value.filter((c) => ids.has(c.catalogId));
}

const departmentRows = computed(() => departmentList.value.map((d) => {
  const students = studentsOfDept(d.id);
  const grades = [...new Set(students.map(gradeOf).filter(Boolean))].sort().reverse();
  const courses = catalogOfDept(d.id);
  return {
    ...d,
    studentCount: students.length,
    courseCount: courses.length,
    classCount: classesOfDept(d.id).length,
    grades,
  };
}));

function openDeptCreate() {
  deptMode.value = 'create';
  Object.assign(deptForm, { id: '', name: '', code: '', description: '' });
  deptModal.value = true;
}
function openDeptEdit(d) {
  deptMode.value = 'edit';
  Object.assign(deptForm, {
    id: d.id, name: d.name, code: d.code || '', description: d.description || '',
  });
  deptModal.value = true;
}
function openDeptDetail(d) {
  const students = studentsOfDept(d.id).map((s) => ({ ...s, grade: gradeOf(s) || '未标注年级' }));
  const gradeMap = new Map();
  students.forEach((s) => gradeMap.set(s.grade, (gradeMap.get(s.grade) || 0) + 1));
  deptDetail.value = {
    ...d,
    grades: [...gradeMap.entries()]
      .map(([grade, count]) => ({ grade, count }))
      .sort((a, b) => String(b.grade).localeCompare(String(a.grade))),
    courses: catalogOfDept(d.id).map((c) => ({
      ...c,
      classCount: classList.value.filter((cl) => cl.catalogId === c.id).length,
    })),
    students,
  };
}
async function saveDepartment() {
  if (!deptForm.name.trim()) {
    toast.error('请填写学院名称');
    return;
  }
  const payload = {
    name: deptForm.name.trim(),
    code: deptForm.code.trim(),
    description: deptForm.description.trim(),
  };
  try {
    const res = deptMode.value === 'create'
      ? await http.post('/departments', payload)
      : await http.put(`/departments/${deptForm.id}`, payload);
    toast.success(res.message || '保存成功');
    deptModal.value = false;
    await loadAll();
    // 学院改名/新增后同步全局用户与课程缓存，避免其他页面仍显示旧学院名
    await refreshAppData(true);
  } catch (e) {
    toast.error(errorMsg(e, '学院保存失败'));
  }
}
async function removeDepartment(d) {
  const ok = await confirmAction({
    title: '删除学院',
    description: `确认删除「${d.name}」？仅当该学院下没有学生、教师和课程时才能删除。`,
    confirmText: '删除',
    danger: true,
  });
  if (!ok) return;
  try {
    const res = await http.delete(`/departments/${d.id}`);
    toast.success(res.message || '已删除');
    await loadAll();
    await refreshAppData(true);
  } catch (e) {
    toast.error(errorMsg(e, '删除失败'));
  }
}


/* ---------------- 专业管理（学院下的二级组织） ---------------- */
const majorModal = ref(false);
const majorDept = ref(null);
const majorList = ref([]);
const majorSaving = ref(false);
const majorForm = reactive({ id: '', name: '', code: '', description: '' });

function resetMajorForm() {
  Object.assign(majorForm, { id: '', name: '', code: '', description: '' });
}

async function loadMajors(deptId) {
  try {
    const res = await http.get(`/departments/${deptId}/majors`);
    majorList.value = res?.data || [];
  } catch {
    majorList.value = [];
  }
}

async function openMajorManage(d) {
  majorDept.value = d;
  resetMajorForm();
  majorModal.value = true;
  await loadMajors(d.id);
}

function openMajorEdit(m) {
  Object.assign(majorForm, {
    id: m.id, name: m.name, code: m.code || '', description: m.description || '',
  });
}

async function saveMajor() {
  if (!majorDept.value) return;
  if (!majorForm.name.trim()) { toast.error('请填写专业名称'); return; }
  majorSaving.value = true;
  const payload = {
    name: majorForm.name.trim(),
    code: majorForm.code.trim(),
    description: majorForm.description.trim(),
  };
  try {
    if (majorForm.id) {
      await http.put(`/departments/${majorDept.value.id}/majors/${majorForm.id}`, payload);
      toast.success('专业已更新');
    } else {
      await http.post(`/departments/${majorDept.value.id}/majors`, payload);
      toast.success('专业已添加');
    }
    resetMajorForm();
    await loadMajors(majorDept.value.id);
    await refreshAppData(true);
  } catch (e) {
    toast.error(errorMsg(e, '专业保存失败'));
  } finally {
    majorSaving.value = false;
  }
}

async function removeMajor(m) {
  if (!majorDept.value) return;
  const ok = await confirmAction({
    title: '删除专业',
    description: `确认删除「${m.name}」？仅在没有任何师生归属该专业时才能删除。`,
    confirmText: '删除',
    danger: true,
  });
  if (!ok) return;
  try {
    await http.delete(`/departments/${majorDept.value.id}/majors/${m.id}`);
    toast.success('专业已删除');
    await loadMajors(majorDept.value.id);
  } catch (e) {
    toast.error(errorMsg(e, '删除失败'));
  }
}


/* ---------------- 课程库导入 ---------------- */
const catalogDept = ref('');
const catalogImportRef = ref(null);
const catalogPreview = ref([]);

const filteredCatalog = computed(() => {
  if (!catalogDept.value) return catalogList.value;
  return catalogList.value.filter((c) => deptIdOf(c) === catalogDept.value);
});
const catalogValidCount = computed(() => catalogPreview.value.filter((c) => !c.reason).length);

function downloadCatalogTemplate() {
  downloadExcelTemplate(
    '课程库导入模板.xlsx',
    ['课程名称', '学分', '学时', '课程性质', '开课学院', '课程简介'],
    ['数据结构与算法', 3, 48, '必修', '计算机学院', '面向计算机专业核心课'],
  );
  toast.success('模板已下载', { description: '必填：课程名称、开课学院；课程代码自动生成' });
}

function triggerCatalogImport() {
  catalogImportRef.value?.click();
}

async function handleCatalogImport(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    if (!departmentList.value.length) await loadAll();
    const deptByName = new Map(departmentList.value.map((d) => [d.name, d]));
    const rows = await readExcelRows(file);
    const parsed = rows
      .map((row) => {
        const department = pickCell(row, ['开课学院', '学院', '院系']);
        const name = pickCell(row, ['课程名称', '课程名', '名称']);
        let reason = '';
        if (!name) reason = '缺少课程名称';
        else if (!department) reason = '缺少开课学院';
        else if (!deptByName.has(department)) reason = `学院「${department}」不存在`;
        return {
          name,
          credits: Number(pickCell(row, ['学分'])) || 3,
          hours: Number(pickCell(row, ['学时'])) || 48,
          category: pickCell(row, ['课程性质', '性质', '类别']) || '必修',
          department,
          departmentId: deptByName.get(department)?.id || '',
          description: pickCell(row, ['课程简介', '简介', '描述']),
          reason,
        };
      })
      .filter((c) => c.name || c.department);
    if (!parsed.length) {
      toast.error('未解析到有效课程，请确认表头包含「课程名称」');
      return;
    }
    catalogPreview.value = parsed;
    const invalid = parsed.filter((c) => c.reason).length;
    if (invalid) {
      toast.warning(`解析完成，${parsed.length - invalid} 门可导入，${invalid} 门需修正`, {
        description: '请查看下方校验结果',
      });
    } else {
      toast.success(`解析成功，共 ${parsed.length} 门课程`);
    }
  } catch (err) {
    toast.error(errorMsg(err, '文件解析失败'));
  } finally {
    if (catalogImportRef.value) catalogImportRef.value.value = '';
  }
}

async function confirmCatalogImport() {
  const rows = catalogPreview.value.filter((c) => !c.reason);
  if (!rows.length) {
    toast.error('没有通过校验的课程，请先修正开课学院');
    return;
  }
  try {
    const res = await http.post('/catalog/import', { courses: rows });
    const skipped = res?.data?.skipped || [];
    if (skipped.length) {
      catalogPreview.value = skipped.map((c) => ({ ...c, reason: c.reason || '未导入' }));
      toast.warning(`成功导入 ${res?.data?.created?.length ?? 0} 门，${skipped.length} 门未导入`, {
        description: '请查看下方失败原因',
      });
    } else {
      toast.success(res.message || '导入完成');
      catalogPreview.value = [];
    }
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '导入失败'));
  }
}

const overview = computed(() => [
  { icon: CalendarRange, label: '学期总数', value: semesterList.value.length, hint: `当前：${semesterList.value.find((s) => Number(s.isCurrent) === 1)?.name || '未设置'}` },
  { icon: Building2, label: '学院总数', value: departmentList.value.length, hint: '教务处统一维护' },
  { icon: BookOpen, label: '课程库课程', value: catalogList.value.length, hint: '全校课程目录' },
  { icon: School, label: '教学班', value: classList.value.length, hint: '本学期与历史开课' },
  { icon: Users, label: '学生人数', value: classList.value.reduce((sum, c) => sum + Number(c.students || 0), 0), hint: '全部教学班合计' },
]);

const filteredClasses = computed(() => {
  const kw = debouncedKeyword.value.trim();
  return classList.value.filter((c) => {
    if (classFilter.value !== 'all' && c.semesterId !== classFilter.value) return false;
    if (!kw) return true;
    return c.name.includes(kw) || c.code.includes(kw) || (c.teacherName || '').includes(kw);
  });
});

const rosterCourse = computed(() => classList.value.find((c) => c.id === rosterClassId.value) || null);

function semesterStatusCls(status) {
  if (status === '进行中') return 'bg-emerald-50 text-emerald-700';
  if (status === '选课中') return 'bg-blue-50 text-blue-700';
  if (status === '已结束') return 'bg-muted text-muted-foreground';
  return 'bg-amber-50 text-amber-700';
}
function classStatusCls(status) {
  if (status === '进行中') return 'bg-emerald-50 text-emerald-700';
  if (status === '已结课') return 'bg-muted text-muted-foreground';
  return 'bg-amber-50 text-amber-700';
}
function errorMsg(e, fallback) {
  return e?.response?.data?.message || e?.message || fallback;
}

async function loadAll() {
  loading.value = true;
  try {
    const [semesters, catalog, classes, teachers, studentsRes, departments] = await Promise.all([
      http.get('/semesters'),
      http.get('/catalog'),
      http.get('/courses'),
      http.get('/users?role=teacher&pageSize=200'),
      http.get('/users?role=student&pageSize=200'),
      http.get('/departments'),
    ]);
    semesterList.value = semesters.data || [];
    catalogList.value = catalog.data || [];
    classList.value = classes.data || [];
    teacherList.value = (teachers.data?.list || []).filter((u) => u.role === 'teacher');
    studentList.value = (studentsRes.data?.list || []).filter((u) => u.role === 'student');
    departmentList.value = departments.data || [];
    if (!rosterClassId.value && classList.value.length) rosterClassId.value = classList.value[0].id;
    await loadRoster();
  } catch (e) {
    toast.error(errorMsg(e, '教务数据加载失败'));
  } finally {
    loading.value = false;
  }
}

/* ---------------- 学期 ---------------- */
const semesterModal = ref(false);
const semesterMode = ref('create');
const semesterForm = reactive({
  id: '', name: '', academicYear: '', termNo: 1,
  startDate: '', endDate: '', enrollStart: '', enrollEnd: '', status: '未开始', isCurrent: false,
});

function openSemesterCreate() {
  semesterMode.value = 'create';
  Object.assign(semesterForm, {
    id: '', name: '', academicYear: '', termNo: 1,
    startDate: '', endDate: '', enrollStart: '', enrollEnd: '', status: '未开始', isCurrent: false,
  });
  semesterModal.value = true;
}
function openSemesterEdit(s) {
  semesterMode.value = 'edit';
  Object.assign(semesterForm, {
    id: s.id, name: s.name, academicYear: s.academicYear, termNo: Number(s.termNo) || 1,
    startDate: s.startDate, endDate: s.endDate, enrollStart: s.enrollStart, enrollEnd: s.enrollEnd,
    status: s.status, isCurrent: Number(s.isCurrent) === 1,
  });
  semesterModal.value = true;
}
async function saveSemester() {
  if (!semesterForm.name.trim()) {
    toast.error('请填写学期名称');
    return;
  }
  try {
    const payload = { ...semesterForm, isCurrent: semesterForm.isCurrent ? 1 : 0 };
    delete payload.id;
    const res = semesterMode.value === 'create'
      ? await http.post('/semesters', payload)
      : await http.put(`/semesters/${semesterForm.id}`, payload);
    toast.success(res.message || '保存成功');
    semesterModal.value = false;
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '学期保存失败'));
  }
}
async function setCurrentSemester(s) {
  try {
    const res = await http.post(`/semesters/${s.id}/current`);
    toast.success(res.message || '已设为当前学期');
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '设置失败'));
  }
}
async function removeSemester(s) {
  const ok = await confirmAction({
    title: '删除学期',
    description: `确认删除学期「${s.name}」？该操作不可恢复。`,
    confirmText: '删除',
    danger: true,
  });
  if (!ok) return;
  try {
    const res = await http.delete(`/semesters/${s.id}`);
    toast.success(res.message || '已删除');
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '删除失败'));
  }
}

/* ---------------- 课程库 ---------------- */
const catalogModal = ref(false);
const catalogMode = ref('create');
const catalogForm = reactive({ id: '', code: '', name: '', credits: 3, hours: 48, category: '必修', departmentId: '', description: '' });

function openCatalogCreate() {
  catalogMode.value = 'create';
  Object.assign(catalogForm, {
    id: '', code: '', name: '', credits: 3, hours: 48, category: '必修',
    departmentId: departmentList.value[0]?.id || '', description: '',
  });
  catalogModal.value = true;
}
function openCatalogEdit(c) {
  catalogMode.value = 'edit';
  Object.assign(catalogForm, {
    id: c.id, code: c.code, name: c.name, credits: Number(c.credits), hours: Number(c.hours),
    category: c.category, departmentId: c.departmentId || '', description: c.description || '',
  });
  catalogModal.value = true;
}
async function saveCatalog() {
  if (!catalogForm.code.trim() || !catalogForm.name.trim()) {
    toast.error('请填写课程代码与名称');
    return;
  }
  if (!catalogForm.departmentId) {
    toast.error('请选择开课学院，学院需先在「学院管理」中新增');
    return;
  }
  try {
    const payload = { ...catalogForm };
    delete payload.id;
    const res = catalogMode.value === 'create'
      ? await http.post('/catalog', payload)
      : await http.put(`/catalog/${catalogForm.id}`, payload);
    toast.success(res.message || '保存成功');
    catalogModal.value = false;
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '课程保存失败'));
  }
}
async function removeCatalog(c) {
  const ok = await confirmAction({
    title: '删除课程',
    description: `确认从课程库删除「${c.name}」？已开设教学班的课程无法删除。`,
    confirmText: '删除',
    danger: true,
  });
  if (!ok) return;
  try {
    const res = await http.delete(`/catalog/${c.id}`);
    toast.success(res.message || '已删除');
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '删除失败'));
  }
}

/* ---------------- 教学班 ---------------- */
const classModal = ref(false);
const classMode = ref('create');
const classForm = reactive({
  id: '', catalogId: '', semesterId: '', teacherId: '', classNo: '01', capacity: 60,
  schedule: '', classroom: '', status: '未开课', enrollStatus: '开放选课', description: '',
});
// 选课课程所属学院，用于提示任课教师应归属的学院
const selectedCatalogDept = computed(() => catalogList.value.find((c) => c.id === classForm.catalogId)?.department || '');

function openClassCreate() {
  classMode.value = 'create';
  const current = semesterList.value.find((s) => Number(s.isCurrent) === 1);
  Object.assign(classForm, {
    id: '', catalogId: '', semesterId: current?.id || '', teacherId: '', classNo: '01', capacity: 60,
    schedule: '', classroom: '', status: '未开课', enrollStatus: '开放选课', description: '',
  });
  classModal.value = true;
}
function openClassEdit(c) {
  classMode.value = 'edit';
  Object.assign(classForm, {
    id: c.id, catalogId: c.catalogId || '', semesterId: c.semesterId || '', teacherId: c.teacherId || '',
    classNo: c.classNo || '01', capacity: Number(c.capacity) || 60,
    schedule: c.schedule || '', classroom: c.classroom || '',
    status: c.status || '未开课', enrollStatus: c.enrollStatus || '开放选课', description: c.description || '',
  });
  classModal.value = true;
}
async function saveClass() {
  if (classMode.value === 'create' && (!classForm.catalogId || !classForm.semesterId || !classForm.teacherId)) {
    toast.error('请选择课程、学期与任课教师');
    return;
  }
  try {
    const payload = { ...classForm };
    delete payload.id;
    const res = classMode.value === 'create'
      ? await http.post('/courses', payload)
      : await http.put(`/courses/${classForm.id}`, payload);
    toast.success(res.message || '保存成功');
    classModal.value = false;
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '开课失败'));
  }
}
async function removeClass(c) {
  const ok = await confirmAction({
    title: '撤销教学班',
    description: `确认撤销教学班「${c.name} ${c.classNo}班」？该教学班的选课与小组数据将一并移除。`,
    confirmText: '撤销',
    danger: true,
  });
  if (!ok) return;
  try {
    const res = await http.delete(`/courses/${c.id}`);
    toast.success(res.message || '已撤销');
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '撤销失败'));
  }
}

/* ---------------- 课程安排 ---------------- */
async function batchAssign() {
  if (!assignClassIds.value.length) {
    toast.error('请勾选至少一个教学班');
    return;
  }
  const accounts = assignText.value.split(/[,，\s]+/).map((s) => s.trim()).filter(Boolean);
  const hasFilter = Boolean(assignGrade.value || assignDept.value || assignClassName.value);
  if (!hasFilter && !accounts.length) {
    toast.error('请按年级/学院/班级筛选，或输入学号');
    return;
  }
  const filterIds = assignTargets.value.map((s) => s.account || s.studentId).filter(Boolean);
  const studentIds = accounts.length ? accounts : filterIds;
  if (!studentIds.length) {
    toast.error('筛选结果为空，请调整筛选条件');
    return;
  }
  assigning.value = true;
  try {
    const res = await http.post('/courses/batch-assign', {
      courseIds: assignClassIds.value,
      className: assignClassName.value || undefined,
      studentIds,
    });
    toast.success(res.message || '分配完成');
    assignClassIds.value = [];
    assignText.value = '';
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '批量分配失败'));
  } finally {
    assigning.value = false;
  }
}

/** 下载教学班学生导入模板 */
function downloadRosterTemplate() {
  downloadExcelTemplate(
    '教学班学生导入模板.xlsx',
    ['学号', '姓名（可选）'],
    ['2021001', '李明'],
  );
  toast.success('模板已下载', { description: '只需填写学号，姓名仅用于核对' });
}

function triggerRosterImport() {
  rosterImportRef.value?.click();
}

async function handleRosterImport(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const rows = await readExcelRows(file);
    const accounts = rows
      .map((row) => pickCell(row, ['学号', '学生学号', '账号']))
      .filter(Boolean);
    if (!accounts.length) {
      toast.error('未解析到学号，请使用下载的模板填写');
      return;
    }
    rosterExcelAccounts.value = [...new Set(accounts)];
    rosterExcelFileName.value = file.name;
    toast.success(`已解析 ${rosterExcelAccounts.value.length} 个学号`, {
      description: '确认无误后点击「导入到教学班」',
    });
  } catch (err) {
    toast.error(errorMsg(err, '文件解析失败'));
  } finally {
    if (rosterImportRef.value) rosterImportRef.value.value = '';
  }
}

async function importRosterExcel() {
  if (!rosterClassId.value) {
    toast.error('请先选择教学班');
    return;
  }
  if (!rosterExcelAccounts.value.length) {
    toast.error('请先上传 Excel 文件');
    return;
  }
  try {
    const res = await http.post(`/courses/${rosterClassId.value}/students/import`, {
      students: rosterExcelAccounts.value.map((account) => ({ studentId: account })),
    });
    toast.success(res.message || '导入完成');
    rosterExcelAccounts.value = [];
    rosterExcelFileName.value = '';
    await loadRoster();
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '导入失败'));
  }
}

/** 按行政班整班导入到当前教学班 */
async function importByClass() {
  if (!rosterClassId.value) {
    toast.error('请先选择教学班');
    return;
  }
  if (!importClassName.value) return;
  try {
    const res = await http.post(`/courses/${rosterClassId.value}/students/import`, {
      className: importClassName.value,
    });
    toast.success(res.message || '导入完成');
    importClassName.value = '';
    await loadRoster();
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '导入失败'));
  }
}

async function loadRoster() {
  if (!rosterClassId.value) {
    rosterStudents.value = [];
    return;
  }
  try {
    const res = await http.get(`/courses/${rosterClassId.value}/students`);
    rosterStudents.value = res.data || [];
  } catch (e) {
    toast.error(errorMsg(e, '名单加载失败'));
  }
}
function openRoster(courseId) {
  rosterClassId.value = courseId;
  tab.value = 'roster';
  loadRoster();
}
async function importStudents() {
  if (!rosterClassId.value) {
    toast.error('请先选择教学班');
    return;
  }
  const accounts = importText.value.split(/[,，\s]+/).map((s) => s.trim()).filter(Boolean);
  if (!accounts.length) {
    toast.error('请输入学号');
    return;
  }
  try {
    const res = await http.post(`/courses/${rosterClassId.value}/students/import`, {
      students: accounts.map((account) => ({ studentId: account })),
    });
    toast.success(res.message || '导入完成');
    importText.value = '';
    await loadRoster();
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '导入失败'));
  }
}
async function removeStudent(s) {
  const ok = await confirmAction({
    title: '移出学生',
    description: `确认将「${s.name}」移出该教学班？`,
    confirmText: '移出',
    danger: true,
  });
  if (!ok) return;
  try {
    const res = await http.delete(`/courses/${rosterClassId.value}/students/${s.id}`);
    toast.success(res.message || '已移出');
    await loadRoster();
    await loadAll();
    await refreshAppData();
  } catch (e) {
    toast.error(errorMsg(e, '移出失败'));
  }
}

onMounted(loadAll);
</script>
