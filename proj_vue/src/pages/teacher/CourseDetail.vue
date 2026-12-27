<template>
  <TeacherLayout>
    <div class="space-y-5">
      <!-- 返回 + 标题 -->
      <div class="flex items-center gap-3">
        <button type="button" @click="router.push('/teacher/courses')" class="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft :size="20" />
        </button>
        <div>
          <h1 class="text-2xl font-bold text-foreground">{{ course.name }}</h1>
          <p class="text-muted-foreground text-sm mt-0.5">{{ course.semester }}</p>
        </div>
      </div>

      <!-- 基础信息 -->
      <div class="bg-white rounded-2xl border border-border p-6">
        <div class="grid grid-cols-2 md:grid-cols-5 gap-6">
          <div v-for="item in baseInfo" :key="item.label">
            <div class="text-xs text-muted-foreground mb-1">{{ item.label }}</div>
            <div class="font-semibold text-foreground">{{ item.value }}</div>
          </div>
          <div>
            <div class="text-xs text-muted-foreground mb-1">邀请码</div>
            <div class="flex items-center gap-2">
              <span class="font-mono font-bold text-primary">{{ course.inviteCode }}</span>
              <button type="button" @click="copyInviteCode" class="text-muted-foreground hover:text-foreground"><Copy :size="14" /></button>
            </div>
          </div>
          <div>
            <div class="text-xs text-muted-foreground mb-1">状态</div>
            <span class="text-xs px-2.5 py-1 rounded-full font-medium" :class="course.status === '进行中' ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-muted-foreground'">{{ course.status }}</span>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="flex border-b border-border overflow-x-auto">
          <button
            v-for="(t, i) in tabs"
            :key="t"
            type="button"
            @click="activeTab = i"
            class="px-5 py-3.5 text-sm font-medium transition-colors whitespace-nowrap"
            :class="activeTab === i ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'"
          >
            {{ t }}
          </button>
        </div>

        <div class="p-5">
          <!-- ── 学生列表 ── -->
          <div v-if="activeTab === 0" class="space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-sm text-muted-foreground">共 {{ courseStudents.length }} 名学生</span>
              <span class="text-xs text-muted-foreground">学生由教务处统一分配，教师不可导入</span>
            </div>

            <!-- 学生卡片列表 -->
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              <div v-for="s in studentRows" :key="s.id" class="bg-white rounded-2xl border border-border p-4 hover:border-primary/30 hover:shadow-sm transition-all flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-base font-bold shrink-0">{{ s.name[0] }}</div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="font-semibold text-foreground text-sm">{{ s.name }}</span>
                    <span v-if="s.isLeader" class="flex items-center gap-0.5 text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full font-medium">
                      <Crown :size="9" />组长
                    </span>
                  </div>
                  <div class="text-xs text-muted-foreground mt-0.5">{{ s.studentId }}</div>
                  <div class="text-xs text-muted-foreground truncate">
                    <span v-if="s.memberGroup">{{ s.memberGroup.name }}</span><span v-else class="text-red-400">未分组</span>
                  </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button v-if="s.memberGroup && !s.isLeader" type="button" @click="handleSetLeader(s.memberGroup.id, s.name)"
                    class="flex items-center gap-0.5 h-7 px-2 text-xs border border-amber-200 text-amber-700 bg-amber-50 rounded-lg hover:bg-amber-100 transition-colors">
                    <UserCog :size="10" />组长
                  </button>
                  <button v-if="!s.memberGroup" type="button" @click="openAssignGroup(s)"
                    class="flex items-center gap-0.5 h-7 px-2 text-xs border border-primary/30 text-primary bg-primary/5 rounded-lg hover:bg-primary/10 transition-colors">
                    <Users :size="10" />分组
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- ── 小组列表 ── -->
          <div v-if="activeTab === 1" class="space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-sm text-muted-foreground">共 {{ localGroups.length }} 个小组</span>
              <button type="button" @click="showGroupModal = true"
                class="flex items-center gap-2 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                <Plus :size="15" />新建小组
              </button>
            </div>
            <div class="space-y-3">
              <div v-for="g in localGroups" :key="g.id" class="rounded-xl border border-border overflow-hidden">
                <!-- 小组头部：可折叠 -->
                <button
                  type="button"
                  @click="expandedGroupId = expandedGroupId === g.id ? null : g.id"
                  class="w-full flex items-center gap-4 p-4 hover:bg-muted/20 transition-colors text-left"
                >
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="font-semibold text-foreground">{{ g.name }}</span>
                      <span class="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{{ g.members.length }}人</span>
                      <span v-if="g.leader" class="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                        <Crown :size="10" />组长：{{ g.leader }}
                      </span>
                    </div>
                    <div class="flex items-center gap-3 mt-1.5">
                      <div class="flex -space-x-1.5">
                        <div v-for="m in g.members.slice(0, 5)" :key="m" class="w-6 h-6 rounded-full bg-primary/20 border-2 border-white flex items-center justify-center text-xs text-primary font-medium">{{ m[0] }}</div>
                        <div v-if="g.members.length > 5" class="w-6 h-6 rounded-full bg-muted border-2 border-white flex items-center justify-center text-xs text-muted-foreground">+{{ g.members.length - 5 }}</div>
                      </div>
                      <div class="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>完成率 {{ g.completionRate }}%</span>
                        <div class="w-20 h-1.5 bg-muted rounded-full overflow-hidden"><div class="h-full bg-primary rounded-full" :style="{ width: g.completionRate + '%' }" /></div>
                      </div>
                    </div>
                  </div>
                  <div class="text-muted-foreground shrink-0">
                    <ChevronUp v-if="expandedGroupId === g.id" :size="16" />
                    <ChevronDown v-else :size="16" />
                  </div>
                </button>

                <!-- 展开：组员管理 -->
                <div v-if="expandedGroupId === g.id" class="border-t border-border bg-muted/20 p-4 space-y-3">
                  <div class="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    <Users :size="12" />成员管理
                  </div>
                  <div class="space-y-2">
                    <div v-for="m in g.members" :key="m" class="flex items-center gap-3 bg-white rounded-xl px-4 py-2.5 border border-border">
                      <div class="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-sm text-primary font-semibold shrink-0">{{ m[0] }}</div>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2">
                          <span class="text-sm font-medium text-foreground">{{ m }}</span>
                          <span v-if="m === g.leader" class="flex items-center gap-0.5 text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full font-medium">
                            <Crown :size="9" />组长
                          </span>
                        </div>
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        <button
                          v-if="m !== g.leader"
                          type="button"
                          @click="handleSetLeader(g.id, m)"
                          class="flex items-center gap-1 h-7 px-2.5 text-xs border border-amber-200 text-amber-700 bg-amber-50 rounded-lg hover:bg-amber-100 transition-colors"
                        >
                          <UserCog :size="11" />设为组长
                        </button>
                        <span v-if="m === g.leader" class="h-7 px-2.5 flex items-center text-xs text-amber-600 font-medium">当前组长</span>
                        <button
                          type="button"
                          @click="handleRemoveMember(g.id, m)"
                          class="h-7 w-7 flex items-center justify-center text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <X :size="13" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <!-- 添加成员 -->
                  <div class="flex items-center gap-2 bg-white rounded-xl p-2 border border-dashed border-border">
                    <select v-model="addMemberTarget[g.id]" class="flex-1 h-8 px-2 rounded-lg border border-border text-xs bg-background outline-none focus:border-primary">
                      <option value="">选择未分组学生...</option>
                      <option v-for="s in ungroupedStudentsFor(g)" :key="s.id" :value="s.id">{{ s.name }}（{{ s.studentId }}）</option>
                    </select>
                    <button
                      type="button"
                      :disabled="!addMemberTarget[g.id]"
                      class="flex items-center gap-1 h-8 px-3 bg-primary text-primary-foreground rounded-lg text-xs font-semibold hover:opacity-90 disabled:opacity-40"
                      @click="handleAddMember(g.id)"
                    >
                      <Plus :size="11" />添加
                    </button>
                  </div>
                  <!-- 无组长时提示 -->
                  <div v-if="!g.leader" class="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 rounded-xl px-4 py-2.5 border border-amber-200">
                    <Crown :size="13" />该小组尚未设置组长，请点击成员旁「设为组长」进行设置
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- ── 任务列表 ── -->
          <div v-if="activeTab === 2" class="space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-sm text-muted-foreground">共 {{ courseTasks.length }} 个任务</span>
              <button type="button" @click="openCreateTask()"
                class="flex items-center gap-2 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                <Plus :size="15" />发布任务
              </button>
            </div>
            <!-- 列表式任务：整行进入详情，右侧提供编辑/删除 -->
            <div v-if="courseTasks.length > 0" class="bg-white rounded-xl border border-border overflow-hidden divide-y divide-border">
              <div
                v-for="t in courseTasks"
                :key="t.id"
                class="flex items-center gap-4 px-4 py-3.5 hover:bg-muted/20 transition-colors cursor-pointer"
                @click="router.push(`/teacher/courses/${course.id}/tasks/${t.id}`)"
              >
                <CheckSquare :size="17" class="text-primary shrink-0" />
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-semibold text-foreground text-sm">{{ t.name }}</span>
                    <span class="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{{ t.assignee || '小组' }}作业</span>
                    <span
                      class="text-xs px-2 py-0.5 rounded-full font-medium"
                      :class="t.status === '已完成' ? 'bg-emerald-50 text-emerald-700' : t.status === '已逾期' ? 'bg-red-50 text-red-600' : t.status === '未开始' ? 'bg-muted text-muted-foreground' : 'bg-amber-50 text-amber-700'"
                    >{{ t.status }}</span>
                    <span v-if="t.peerReview" class="text-xs text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">互评</span>
                  </div>
                  <div class="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
                    <span>{{ t.type }}</span>
                    <span>截止 {{ t.deadline }}</span>
                    <span>完成率 {{ t.completionRate }}%</span>
                  </div>
                </div>
                <div class="w-24 h-1.5 bg-muted rounded-full overflow-hidden shrink-0 hidden md:block">
                  <div class="h-full bg-primary rounded-full" :style="{ width: t.completionRate + '%' }" />
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button type="button" class="h-8 px-2.5 text-xs text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-lg transition-colors" @click.stop="openEditTask(t)">
                    <Pencil :size="12" class="inline mr-1" />编辑
                  </button>
                  <button type="button" class="h-8 px-2.5 text-xs text-red-500 hover:bg-red-50 rounded-lg transition-colors" @click.stop="handleDeleteTask(t)">
                    <Trash2 :size="12" class="inline mr-1" />删除
                  </button>
                  <ChevronRight :size="16" class="text-muted-foreground ml-1" />
                </div>
              </div>
            </div>
            <div v-if="courseTasks.length === 0" class="py-8 text-center text-sm text-muted-foreground bg-white rounded-2xl border border-border">
              本课程暂无任务，点击右上角「发布任务」创建
            </div>
          </div>

          <!-- ── 公告 ── -->
          <div v-if="activeTab === 3" class="space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-sm text-muted-foreground">共 {{ courseAnnouncements.length }} 条公告</span>
              <button type="button" @click="showAnnouncementModal = true"
                class="flex items-center gap-2 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                <Plus :size="15" />发布公告
              </button>
            </div>
            <div v-for="a in courseAnnouncements" :key="a.id" class="p-4 rounded-xl border border-border hover:bg-muted/20 transition-colors">
              <div class="flex items-start justify-between gap-4">
                <div class="font-semibold text-foreground">{{ a.title }}</div>
                <div class="flex items-center gap-3 shrink-0">
                  <span class="text-xs text-muted-foreground">{{ a.author }} · {{ a.time }}</span>
                  <button type="button" @click="handleEditAnnouncement(a)" class="flex items-center gap-1 h-7 px-2 text-xs text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"><Pencil :size="12" />编辑</button>
                  <button type="button" @click="handleDeleteAnnouncement(a)" class="flex items-center gap-1 h-7 px-2 text-xs text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 :size="12" />删除</button>
                </div>
              </div>
              <div class="text-sm text-muted-foreground mt-2 leading-relaxed prose prose-sm max-w-none" v-html="a.content" />
            </div>
          </div>

          <!-- ── 课程资料 ── -->
          <div v-if="activeTab === 4" class="space-y-4">
            <!-- 工具栏 -->
            <div class="flex items-center gap-2 flex-wrap">
              <button type="button" @click="showChapterModal = true"
                class="flex items-center gap-1.5 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                <Plus :size="14" />创建章节
              </button>
              <button type="button" @click="triggerChapterImport"
                class="flex items-center gap-1.5 h-9 px-4 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">
                <Upload :size="14" />导入章节
              </button>
              <button type="button" @click="downloadChapterTemplate"
                class="flex items-center gap-1.5 h-9 px-3 border border-border text-muted-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">
                <Download :size="14" />模板
              </button>
              <input ref="chapterImportRef" type="file" accept=".xlsx,.xls" class="hidden" @change="handleChapterImport" />
              <div class="flex-1" />
              <button v-if="selectedChapterId" type="button" @click="triggerResourceUpload"
                class="flex items-center gap-1.5 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                <Upload :size="14" />上传资料到该章节
              </button>
              <input ref="resourceUploadRef" type="file" accept=".pdf,.pptx,.ppt,.docx,.doc,.xlsx,.xls,.zip" class="hidden" @change="handleResourceUpload" />
            </div>

            <!-- 章节树 + 资料列表 -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <!-- 左：章节树 -->
              <div class="bg-white rounded-2xl border border-border overflow-hidden">
                <div class="px-4 py-3 border-b border-border">
                  <span class="text-sm font-semibold text-foreground">课程章节</span>
                  <span class="ml-2 text-xs text-muted-foreground">{{ chapters.length }} 个节点</span>
                </div>
                <div class="overflow-y-auto max-h-[520px] p-2 space-y-0.5">
                  <div v-for="ch in chapterTree" :key="ch.id">
                    <div
                      class="group flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
                      :class="selectedChapterId === ch.id ? 'bg-primary/8 text-primary font-medium' : 'hover:bg-muted/50 text-foreground'"
                      @click="selectChapter(ch.id)"
                    >
                      <template v-if="ch.children.length > 0">
                        <button type="button" @click.stop="toggleExpand(ch.id)" class="p-0.5 rounded hover:bg-muted/70">
                          <ChevronDown v-if="expandedChapters.has(ch.id)" :size="14" class="shrink-0" />
                          <ChevronRight v-else :size="14" class="shrink-0" />
                        </button>
                      </template>
                      <span v-else class="w-3.5 shrink-0" />
                      <FolderOpen v-if="expandedChapters.has(ch.id)" :size="15" class="shrink-0 text-amber-500" />
                      <Folder v-else :size="15" class="shrink-0 text-amber-400" />
                      <span class="truncate flex-1">{{ ch.title }}</span>
                      <span class="text-xs text-muted-foreground shrink-0">{{ getChapterResources(ch.id).length }}</span>
                      <button type="button" @click.stop="handleDeleteChapter(ch)" class="p-1 rounded text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-red-500 hover:bg-red-50 transition-all shrink-0"><Trash2 :size="13" /></button>
                    </div>
                    <template v-if="expandedChapters.has(ch.id)">
                      <div
                        v-for="sub in ch.children"
                        :key="sub.id"
                        class="group flex items-center gap-2 pl-8 pr-3 py-2 rounded-xl text-sm transition-colors cursor-pointer"
                        :class="selectedChapterId === sub.id ? 'bg-primary/8 text-primary font-medium' : 'hover:bg-muted/50 text-muted-foreground hover:text-foreground'"
                        @click="selectedChapterId = sub.id"
                      >
                        <FileText :size="13" class="shrink-0 text-muted-foreground" />
                        <span class="truncate flex-1">{{ sub.title }}</span>
                        <span class="text-xs text-muted-foreground shrink-0">{{ getChapterResources(sub.id).length }}</span>
                        <button type="button" @click.stop="handleDeleteChapter(sub)" class="p-1 rounded text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-red-500 hover:bg-red-50 transition-all shrink-0"><Trash2 :size="13" /></button>
                      </div>
                    </template>
                  </div>
                </div>
              </div>

              <!-- 右：资料列表 -->
              <div class="lg:col-span-2 bg-white rounded-2xl border border-border overflow-hidden">
                <template v-if="selectedChapterId">
                  <div class="px-5 py-3 border-b border-border flex items-center justify-between">
                    <span class="text-sm font-semibold text-foreground">{{ selectedChapterTitle }}</span>
                    <span class="text-xs text-muted-foreground">{{ getChapterResources(selectedChapterId).length }} 份资料</span>
                  </div>
                  <!-- 拖放区 -->
                  <div
                    class="m-4 border-2 border-dashed border-border rounded-xl p-5 text-center hover:border-primary/40 transition-colors cursor-pointer"
                    @click="triggerResourceUpload"
                    @dragover.prevent
                    @drop.prevent="handleDrop"
                  >
                    <Upload :size="20" class="mx-auto text-muted-foreground mb-1" />
                    <div class="text-xs text-muted-foreground">拖拽文件到此处或点击上传</div>
                  </div>
                  <div class="divide-y divide-border mx-4 mb-4 rounded-xl border border-border overflow-hidden">
                    <template v-if="getChapterResources(selectedChapterId).length > 0">
                      <div v-for="r in getChapterResources(selectedChapterId)" :key="r.id" class="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors">
                        <FileIcon :type="r.type" />
                        <div class="flex-1 min-w-0">
                          <button type="button" class="block max-w-full text-sm font-medium text-foreground truncate text-left hover:text-primary transition-colors" @click="previewResource = r">{{ r.name }}</button>
                          <div class="text-xs text-muted-foreground mt-0.5">{{ r.size }} · {{ r.uploadTime }}</div>
                        </div>
                        <button type="button" class="text-primary text-sm hover:underline shrink-0" @click="previewResource = r">预览</button>
                        <a :href="r.url" :download="r.name" class="text-muted-foreground text-sm hover:text-foreground shrink-0">下载</a>
                      </div>
                    </template>
                    <div v-else class="py-10 text-center text-sm text-muted-foreground">该章节暂无资料，点击上方上传</div>
                  </div>
                </template>
                <div v-else class="flex flex-col items-center justify-center h-64 text-muted-foreground">
                  <Folder :size="40" class="text-muted-foreground/40 mb-3" />
                  <p class="text-sm">请在左侧选择章节查看或上传资料</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── 新建小组 Modal ── -->
    <div v-if="showGroupModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="showGroupModal = false" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-md p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold text-foreground">新建小组</h3>
          <button type="button" @click="showGroupModal = false" class="text-muted-foreground hover:text-foreground"><X :size="20" /></button>
        </div>
        <div>
          <label class="block text-sm font-medium text-foreground mb-1.5">小组名称 <span class="text-red-500">*</span></label>
          <input type="text" v-model="newGroupName" placeholder="例如：天工组" :class="inputCls" />
        </div>
        <div>
          <label class="block text-sm font-medium text-foreground mb-1.5">组长（可选，后续添加）</label>
          <select v-model="newGroupLeader" :class="inputCls">
            <option value="">暂不指定</option>
            <option v-for="s in courseStudents" :key="s.id" :value="s.name">{{ s.name }} ({{ s.studentId }})</option>
          </select>
        </div>
        <div class="flex gap-3 pt-2">
          <button type="button" @click="handleCreateGroup" class="flex-1 h-10 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">创建小组</button>
          <button type="button" @click="showGroupModal = false" class="flex-1 h-10 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">取消</button>
        </div>
      </div>
    </div>

    <!-- ── 发布任务 Modal ── -->
    <div v-if="showTaskModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="showTaskModal = false" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold text-foreground">{{ editingTaskId ? '编辑任务' : '发布任务' }}</h3>
          <button type="button" @click="showTaskModal = false" class="text-muted-foreground hover:text-foreground"><X :size="20" /></button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-foreground mb-1.5">任务名称 <span class="text-red-500">*</span></label>
            <input type="text" v-model="taskForm.name" placeholder="请输入任务名称" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">开始时间</label>
            <input type="date" v-model="taskForm.startDate" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">截止时间 <span class="text-red-500">*</span></label>
            <input type="date" v-model="taskForm.deadline" :class="inputCls" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">任务类型</label>
            <div class="flex gap-2">
              <button
                v-for="t in TASK_TYPES"
                :key="t"
                type="button"
                @click="taskForm.type = t"
                class="flex-1 h-10 rounded-xl text-sm font-medium transition-colors border"
                :class="taskForm.type === t ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-foreground hover:bg-muted/50'"
              >
                {{ t }}
              </button>
            </div>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-foreground mb-1.5">作业对象</label>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="scope in ['个人', '小组']"
              :key="scope"
              type="button"
              class="h-10 rounded-xl border text-sm font-medium transition-colors"
              :class="taskForm.assignee === scope ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-foreground hover:bg-muted/50'"
              @click="taskForm.assignee = scope"
            >{{ scope }}作业</button>
          </div>
          <p class="text-xs text-muted-foreground mt-1.5">{{ taskForm.assignee === '个人' ? '每名学生独立提交，无需加入小组或创建子任务。' : '学生按小组协作，可拆分子任务并提交小组成果。' }}</p>
        </div>

        <label v-if="taskForm.assignee === '小组'" class="flex items-center gap-2 cursor-pointer text-sm text-foreground">
          <input type="checkbox" v-model="taskForm.peerReview" class="rounded" />
          开启互评功能
        </label>

        <!-- 子任务节点模式 -->
        <div v-if="taskForm.assignee === '小组'" class="border border-border rounded-xl p-4 space-y-3">
          <div class="text-sm font-semibold text-foreground">子任务模式</div>
          <div class="grid grid-cols-2 gap-3">
            <button
              type="button"
              @click="taskForm.subTaskMode = 'leader'"
              class="flex flex-col items-start gap-1 p-3 rounded-xl border-2 text-left transition-all"
              :class="taskForm.subTaskMode === 'leader' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'"
            >
              <span class="text-sm font-medium text-foreground">组长自定义</span>
              <span class="text-xs text-muted-foreground">组长可参考教师提供的子任务，自行添加或调整</span>
            </button>
            <button
              type="button"
              @click="taskForm.subTaskMode = 'fixed'"
              class="flex flex-col items-start gap-1 p-3 rounded-xl border-2 text-left transition-all"
              :class="taskForm.subTaskMode === 'fixed' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'"
            >
              <span class="text-sm font-medium text-foreground">固定子任务</span>
              <span class="text-xs text-muted-foreground">教师设置的子任务固定下发，学生无法修改</span>
            </button>
          </div>
        </div>

        <!-- 参考子任务 -->
        <div v-if="taskForm.assignee === '小组'" class="border-t border-border pt-4 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-sm font-semibold text-foreground">{{ taskForm.subTaskMode === 'fixed' ? '固定子任务' : '参考子任务' }}</span>
              <span class="text-xs text-muted-foreground ml-2">（可选）</span>
            </div>
            <button type="button" @click="addSubTask" class="flex items-center gap-1.5 h-8 px-3 border border-border text-foreground rounded-xl text-xs hover:bg-muted/50 transition-colors">
              <Plus :size="13" />添加
            </button>
          </div>
          <div v-if="subTaskDrafts.length === 0" class="text-xs text-muted-foreground py-2">暂无子任务，点击右上角「添加」</div>
          <div v-for="(st, idx) in subTaskDrafts" :key="st.id" class="flex items-start gap-3 p-3 rounded-xl bg-muted/30 border border-border">
            <div class="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary shrink-0 mt-2">{{ idx + 1 }}</div>
            <div class="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 gap-2">
              <input
                type="text"
                v-model="st.name"
                placeholder="子任务名称"
                class="h-9 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary transition-colors"
              />
              <select v-model="st.difficulty" class="h-9 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary transition-colors">
                <option v-for="d in DIFFICULTY_LEVELS" :key="d" :value="d">{{ d }}</option>
              </select>
            </div>
            <button type="button" @click="removeSubTask(st.id)" class="text-muted-foreground hover:text-red-500 transition-colors mt-2 shrink-0"><X :size="16" /></button>
          </div>
        </div>

        <div class="flex gap-3 pt-2">
          <button type="button" @click="handleSaveTask" class="flex-1 h-10 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">{{ editingTaskId ? '保存修改' : '发布任务' }}</button>
          <button type="button" @click="showTaskModal = false" class="flex-1 h-10 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">取消</button>
        </div>
      </div>
    </div>

    <!-- ── 发布公告 Modal ── -->
    <div v-if="showAnnouncementModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="closeAnnouncementModal" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold text-foreground">{{ editingAnnouncement ? '编辑公告' : '发布公告' }}</h3>
          <button type="button" @click="closeAnnouncementModal" class="text-muted-foreground hover:text-foreground"><X :size="20" /></button>
        </div>
        <div>
          <label class="block text-sm font-medium text-foreground mb-1.5">公告标题 <span class="text-red-500">*</span></label>
          <input type="text" v-model="annoTitle" placeholder="请输入公告标题" :class="inputCls" />
        </div>
        <div>
          <label class="block text-sm font-medium text-foreground mb-1.5">公告内容（支持 HTML）</label>
          <div class="flex gap-2 mb-2">
            <button
              v-for="tpl in htmlTemplates"
              :key="tpl"
              type="button"
              @click="annoContent = annoContent + tpl"
              class="h-7 px-2 text-xs border border-border rounded-lg text-muted-foreground hover:bg-muted/50 transition-colors"
            >
              {{ tplLabel(tpl) }}
            </button>
            <span class="text-xs text-muted-foreground self-center ml-1">HTML 标签</span>
          </div>
          <textarea
            v-model="annoContent"
            placeholder="支持 HTML，例如：<p>内容</p><ul><li>条目</li></ul>"
            :rows="5"
            class="w-full px-3 py-2 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors resize-y font-mono"
          />
          <div v-if="annoContent" class="mt-2 p-3 rounded-xl bg-muted/30 border border-border">
            <div class="text-xs text-muted-foreground mb-1">预览：</div>
            <div class="text-sm prose prose-sm max-w-none" v-html="annoContent" />
          </div>
        </div>
        <div class="flex gap-3 pt-2">
          <button type="button" @click="handleSaveAnnouncement" class="flex-1 h-10 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">{{ editingAnnouncement ? '保存修改' : '发布公告' }}</button>
          <button type="button" @click="closeAnnouncementModal" class="flex-1 h-10 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">取消</button>
        </div>
      </div>
    </div>

    <!-- ── 创建章节 Modal ── -->
    <div v-if="showChapterModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="showChapterModal = false" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-md p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold text-foreground">创建章节</h3>
          <button type="button" @click="showChapterModal = false" class="text-muted-foreground hover:text-foreground"><X :size="20" /></button>
        </div>
        <div>
          <label class="block text-sm font-medium text-foreground mb-1.5">章节名称 <span class="text-red-500">*</span></label>
          <input type="text" v-model="newChapterName" placeholder="例如：第五章 软件维护" :class="inputCls" />
        </div>
        <div>
          <label class="block text-sm font-medium text-foreground mb-1.5">所属父章节（可选，不选则为顶级章节）</label>
          <select v-model="newChapterParent" :class="inputCls">
            <option value="">顶级章节</option>
            <option v-for="c in rootChapters" :key="c.id" :value="c.id">{{ c.title }}</option>
          </select>
        </div>
        <div class="flex gap-3 pt-2">
          <button type="button" @click="handleCreateChapter" class="flex-1 h-10 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">创建章节</button>
          <button type="button" @click="showChapterModal = false" class="flex-1 h-10 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">取消</button>
        </div>
      </div>
    </div>

    <!-- ── 学生分组 Modal ── -->
    <div v-if="assignTarget" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="assignTarget = null" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-md p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold text-foreground">将学生加入小组</h3>
          <button type="button" @click="assignTarget = null" class="text-muted-foreground hover:text-foreground"><X :size="20" /></button>
        </div>
        <div class="text-sm text-muted-foreground bg-muted/50 rounded-xl px-3 py-2">
          学生：{{ assignTarget.name }}（{{ assignTarget.studentId }}）
        </div>
        <div>
          <label class="block text-sm font-medium text-foreground mb-1.5">选择小组</label>
          <select v-model="assignGroupId" :class="inputCls">
            <option value="">请选择小组</option>
            <option v-for="g in localGroups" :key="g.id" :value="g.id">{{ g.name }}（{{ g.members.length }}人）</option>
          </select>
        </div>
        <p v-if="localGroups.length === 0" class="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          当前课程还没有小组，请先在「小组管理」中新建小组。
        </p>
        <div class="flex gap-3 pt-2">
          <button type="button" :disabled="!assignGroupId" @click="confirmAssignGroup" class="flex-1 h-10 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-40">确认加入</button>
          <button type="button" @click="assignTarget = null" class="flex-1 h-10 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">取消</button>
        </div>
      </div>
    </div>

    <ResourcePreview :resource="previewResource" @close="previewResource = null" />
  </TeacherLayout>
</template>

<script setup>
import { computed, h, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import TeacherLayout from '@/components/layouts/TeacherLayout.vue';
import ResourcePreview from '@/components/ResourcePreview.vue';
import {
  courses, groups, tasks, subTasks, announcements, courseResources, courseChapters,
  refreshTasks, refreshGroups, refreshCourseDetail,
} from '@/data/appData';
import http from '@/services/http';
import { confirmAction } from '@/services/confirm';
import { readExcelRows, pickCell, downloadExcelTemplate } from '@/utils/excel';
import {
  ArrowLeft, Copy, Upload, Download, Plus, X, FileText, FileSpreadsheet,
  File, MonitorPlay, ChevronDown, ChevronRight, FolderOpen, Folder,
  Crown, Users, UserCog, ChevronUp, Eye, CheckSquare, Pencil, Trash2,
} from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const route = useRoute();
const router = useRouter();
const activeTab = ref(0);

const emptyCourse = {
  id: route.params.id, name: '加载中...', semester: '', teacher: '', classNo: '', credits: 0,
  schedule: '', classroom: '', inviteCode: '-', status: '', createdAt: '',
};
const courseDetail = ref(null);
const course = computed(() =>
  courseDetail.value || courses.find((c) => c.id === route.params.id) || emptyCourse,
);

// 当前教学班的学生 / 任务 / 公告（按课程过滤，新开教学班默认为空）
const courseStudents = ref([]);
const courseTasks = ref([]);
const courseAnnouncements = ref([]);
const previewResource = ref(null);

async function loadCourseStudents() {
  const res = await http.get(`/courses/${route.params.id}/students`).catch(() => []);
  courseStudents.value = (res?.data || []).map((s) => ({
    id: s.id,
    name: s.name,
    studentId: s.studentId || s.account || '',
    class: s.className || '',
    email: s.email || '',
    phone: s.phone || '',
    group: s.groupName || '',
  }));
}

async function loadCourseDetail() {
  try {
    const res = await http.get(`/courses/${route.params.id}`);
    const c = res?.data;
    if (c) {
      courseDetail.value = {
        id: c.id, name: c.name, semester: c.semester, teacher: c.teacherName || '',
        classNo: c.classNo || '01', credits: Number(c.credits) || 0,
        schedule: c.schedule || '', classroom: c.classroom || '',
        inviteCode: c.inviteCode || '-', status: c.status || '', createdAt: String(c.createdAt || '').slice(0, 10),
      };
    }
  } catch (err) {
    toast.error(err?.response?.data?.message || '教学班信息加载失败');
  }
  await loadCourseStudents();
  syncCourseLists();
}

function syncCourseLists() {
  const cid = course.value?.id;
  localGroups.value = groups
    .filter((g) => g.courseId === cid)
    .map((g) => ({ ...g, members: [...(g.members || [])] }));
  chapters.value = courseChapters.filter((c) => c.courseId === cid).map((c) => ({ ...c }));
  resources.value = courseResources.filter((r) => r.courseId === cid).map((r) => ({ ...r }));
  courseTasks.value = tasks.filter((t) => t.courseId === cid).map((t) => ({ ...t }));
  courseAnnouncements.value = announcements.filter((a) => a.courseId === cid).map((a) => ({ ...a }));
}

onMounted(loadCourseDetail);

const tabs = ['学生列表', '小组列表', '任务列表', '公告', '课程资料'];

// 子任务难度
const DIFFICULTY_LEVELS = ['简单', '中等', '困难', '专家'];

// 任务类型
const TASK_TYPES = ['简答', '讨论', '程序'];

const baseInfo = computed(() => [
  { label: '课程名称', value: course.value.name },
  { label: '教学班', value: `${course.value.classNo || '01'} 班` },
  { label: '任课教师', value: course.value.teacher },
  { label: '上课安排', value: `${course.value.schedule || '未排课'} · ${course.value.classroom || '待定'}` },
  { label: '开课时间', value: course.value.createdAt },
]);

const copyInviteCode = () => {
  navigator.clipboard.writeText(course.value.inviteCode);
  toast.success('已复制邀请码');
};

const FileIcon = {
  props: { type: { type: String, default: '' } },
  setup(props) {
    return () => {
      if (props.type === 'pdf') return h(FileText, { size: 18, class: 'text-red-500' });
      if (props.type === 'xlsx' || props.type === 'xls') return h(FileSpreadsheet, { size: 18, class: 'text-emerald-600' });
      if (props.type === 'pptx') return h(MonitorPlay, { size: 18, class: 'text-orange-500' });
      if (props.type === 'docx') return h(FileText, { size: 18, class: 'text-blue-500' });
      return h(File, { size: 18, class: 'text-muted-foreground' });
    };
  },
};

// ── 新建小组 ──
const localGroups = ref(groups.filter((g) => g.courseId === course.value?.id).map((g) => ({ ...g, members: [...(g.members || [])] })));
const showGroupModal = ref(false);
const newGroupName = ref('');
const newGroupLeader = ref('');
const expandedGroupId = ref(null);

const handleCreateGroup = async () => {
  if (!newGroupName.value.trim()) { toast.error('请填写小组名称'); return; }
  try {
    const leader = courseStudents.value.find((s) => s.name === newGroupLeader.value);
    await http.post('/groups', {
      courseId: course.value.id,
      name: newGroupName.value.trim(),
      leaderId: leader?.id,
    });
    await refreshGroups();
    syncCourseLists();
    toast.success(`小组「${newGroupName.value}」创建成功`);
    showGroupModal.value = false; newGroupName.value = ''; newGroupLeader.value = '';
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  }
};

const handleSetLeader = async (groupId, member) => {
  try {
    const detail = (await http.get(`/groups/${groupId}`))?.data;
    const found = (detail?.members || []).find((m) => m.name === member);
    if (!found) { toast.error('未找到该成员'); return; }
    await http.put(`/groups/${groupId}`, { leaderId: found.studentId, leaderName: found.name });
    await refreshGroups();
    syncCourseLists();
    toast.success(`已将「${member}」设为组长`);
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  }
};

const handleRemoveMember = async (groupId, member) => {
  try {
    const detail = (await http.get(`/groups/${groupId}`))?.data;
    const found = (detail?.members || []).find((m) => m.name === member);
    if (!found) { toast.error('未找到该成员'); return; }
    await http.delete(`/groups/${groupId}/members/${found.id}`);
    await refreshGroups();
    syncCourseLists();
    addMemberTarget.value[groupId] = '';
    toast.success(`已移除成员「${member}」`);
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  }
};

// ── 学生分组 / 小组成员添加 ──
const addMemberTarget = ref({});
const assignTarget = ref(null);
const assignGroupId = ref('');

const openAssignGroup = (student) => {
  assignTarget.value = student;
  assignGroupId.value = '';
};

const confirmAssignGroup = async () => {
  if (!assignTarget.value || !assignGroupId.value) return;
  try {
    await http.post(`/groups/${assignGroupId.value}/members`, { studentId: assignTarget.value.id });
    await refreshGroups();
    syncCourseLists();
    toast.success(`已将「${assignTarget.value.name}」加入小组`);
    assignTarget.value = null;
    assignGroupId.value = '';
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  }
};

/** 该课程中尚未加入任何小组的学生 */
const ungroupedStudentsFor = (group) => courseStudents.value.filter((s) => {
  if (group.members.includes(s.name)) return false;
  return !localGroups.value.some((g) => g.members.includes(s.name));
});

const handleAddMember = async (groupId) => {
  const studentId = addMemberTarget.value[groupId];
  if (!studentId) return;
  try {
    await http.post(`/groups/${groupId}/members`, { studentId });
    await refreshGroups();
    syncCourseLists();
    addMemberTarget.value = { ...addMemberTarget.value, [groupId]: '' };
    toast.success('成员已添加');
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  }
};

// 学生卡片（含所属小组 / 是否组长）
const studentRows = computed(() => courseStudents.value.map((s) => {
  const memberGroup = localGroups.value.find((g) => g.members.includes(s.name));
  const isLeader = memberGroup?.leader === s.name;
  return { ...s, memberGroup, isLeader };
}));

// ── 发布 / 编辑 / 删除 任务 ──
const showTaskModal = ref(false);
const editingTaskId = ref(null);
/** 编辑时记录原有的参考子任务 id，用于在保存时计算哪些被删除 */
const originalRefSubIds = ref([]);
const taskForm = ref({ name: '', startDate: '', deadline: '', type: '简答', assignee: '小组', peerReview: false, subTaskMode: 'leader' });
const subTaskDrafts = ref([]);

const EMPTY_TASK_FORM = { name: '', startDate: '', deadline: '', type: '简答', assignee: '小组', peerReview: false, subTaskMode: 'leader' };

const addSubTask = () => { subTaskDrafts.value = [...subTaskDrafts.value, { id: `new_${Date.now()}`, name: '', difficulty: '中等', _saved: false }]; };
const removeSubTask = (sid) => { subTaskDrafts.value = subTaskDrafts.value.filter((s) => s.id !== sid); };

const resetTaskForm = () => {
  taskForm.value = { ...EMPTY_TASK_FORM };
  subTaskDrafts.value = [];
  editingTaskId.value = null;
  originalRefSubIds.value = [];
};

const openCreateTask = () => {
  resetTaskForm();
  showTaskModal.value = true;
};

const openEditTask = (t) => {
  resetTaskForm();
  editingTaskId.value = t.id;
  taskForm.value = {
    name: t.name,
    startDate: t.startDate || '',
    deadline: t.deadline || '',
    type: t.type || '简答',
    assignee: t.assignee || '小组',
    peerReview: Boolean(t.peerReview),
    subTaskMode: t.subTaskMode === 'fixed' ? 'fixed' : 'leader',
  };
  // 教师设置的参考子任务（groupId 为空）
  const refs = subTasks.filter((s) => s.taskId === t.id && !s.groupId);
  originalRefSubIds.value = refs.map((s) => s.id);
  subTaskDrafts.value = refs.map((s) => ({ id: s.id, name: s.name, difficulty: s.difficulty || '中等', _saved: true }));
  showTaskModal.value = true;
};

const handleSaveTask = async () => {
  if (!taskForm.value.name.trim() || !taskForm.value.deadline) { toast.error('请填写任务名称和截止时间'); return; }
  const payload = {
    name: taskForm.value.name.trim(),
    startDate: taskForm.value.startDate || undefined,
    deadline: taskForm.value.deadline,
    type: taskForm.value.type,
    peerReviewOpen: taskForm.value.assignee === '小组' && taskForm.value.peerReview,
    assignee: taskForm.value.assignee,
    subTaskMode: taskForm.value.assignee === '小组' ? taskForm.value.subTaskMode : 'leader',
  };
  try {
    let taskId = editingTaskId.value;
    if (taskId) {
      // ── 编辑 ──
      await http.put(`/tasks/${taskId}`, payload);
      const keptIds = new Set();
      for (const st of taskForm.value.assignee === '小组' ? subTaskDrafts.value : []) {
        if (!st.name.trim()) continue;
        if (st._saved) {
          await http.put(`/tasks/subtasks/${st.id}`, { name: st.name.trim(), difficulty: st.difficulty });
          keptIds.add(st.id);
        } else {
          await http.post(`/tasks/${taskId}/subtasks`, {
            name: st.name.trim(),
            difficulty: st.difficulty,
            deadline: taskForm.value.deadline,
            source: 'teacher_ref',
          });
        }
      }
      // 被删除的参考子任务
      for (const id of originalRefSubIds.value) {
        if (!keptIds.has(id)) await http.delete(`/tasks/subtasks/${id}`).catch(() => {});
      }
      toast.success(`任务「${taskForm.value.name}」已更新`);
    } else {
      // ── 新建 ──
      const res = await http.post('/tasks', { courseId: course.value.id, ...payload });
      taskId = res?.data?.id;
      if (taskId) {
        for (const st of (taskForm.value.assignee === '小组' ? subTaskDrafts.value : []).filter((s) => s.name.trim())) {
          await http.post(`/tasks/${taskId}/subtasks`, {
            name: st.name.trim(),
            difficulty: st.difficulty,
            deadline: taskForm.value.deadline,
            source: 'teacher_ref',
          });
        }
      }
      toast.success(`任务「${taskForm.value.name}」已发布给全班`);
    }
    // 只刷新任务模块，不再全量重拉课程/小组等十几个接口
    await refreshTasks();
    syncCourseLists();
    showTaskModal.value = false;
    resetTaskForm();
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  }
};

const handleDeleteTask = async (t) => {
  const ok = await confirmAction({
    title: '删除任务',
    description: `确定删除任务「${t.name}」吗？该任务下的子任务与提交记录也会一并删除，且不可恢复。`,
    confirmText: '删除',
    danger: true,
  });
  if (!ok) return;
  try {
    await http.delete(`/tasks/${t.id}`);
    await refreshTasks();
    syncCourseLists();
    toast.success(`任务「${t.name}」已删除`);
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  }
};

// ── 发布公告 ──
const showAnnouncementModal = ref(false);
const editingAnnouncement = ref(null);
const annoTitle = ref('');
const annoContent = ref('');
const htmlTemplates = ['<b>加粗</b>', '<i>斜体</i>', '<ul><li>列表</li></ul>', '<a href="#">链接</a>'];

const tplLabel = (tpl) => tpl.includes('加粗') ? 'B' : tpl.includes('斜体') ? 'I' : tpl.includes('列表') ? '•' : 'A';

function closeAnnouncementModal() {
  showAnnouncementModal.value = false;
  editingAnnouncement.value = null;
  annoTitle.value = '';
  annoContent.value = '';
}

function handleEditAnnouncement(a) {
  editingAnnouncement.value = a;
  annoTitle.value = a.title || '';
  annoContent.value = a.content || '';
  showAnnouncementModal.value = true;
}

async function handleSaveAnnouncement() {
  if (!annoTitle.value.trim()) { toast.error('请填写公告标题'); return; }
  try {
    if (editingAnnouncement.value) {
      await http.put(`/courses/announcements/${editingAnnouncement.value.id}`, {
        title: annoTitle.value.trim(), content: annoContent.value,
      });
      toast.success('公告已更新');
    } else {
      await http.post(`/courses/${course.value.id}/announcements`, {
        title: annoTitle.value.trim(), content: annoContent.value,
      });
      toast.success('公告发布成功');
    }
    await refreshCourseDetail(course.value.id);
    syncCourseLists();
    closeAnnouncementModal();
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  }
}

async function handleDeleteAnnouncement(a) {
  const ok = await confirmAction({
    title: '删除公告',
    description: `确定删除公告「${a.title}」吗？删除后不可恢复。`,
    confirmText: '删除',
    danger: true,
  });
  if (!ok) return;
  try {
    await http.delete(`/courses/announcements/${a.id}`);
    await refreshCourseDetail(course.value.id);
    syncCourseLists();
    toast.success('公告已删除');
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '删除失败');
  }
}

// ── 章节管理 ──
const chapters = ref(courseChapters.filter((c) => c.courseId === course.value?.id).map((c) => ({ ...c })));
const expandedChapters = ref(new Set());
const selectedChapterId = ref(null);
const showChapterModal = ref(false);
const newChapterName = ref('');
const newChapterParent = ref('');
const chapterImportRef = ref(null);

const toggleChapter = (id) => {
  const next = new Set(expandedChapters.value);
  if (next.has(id)) next.delete(id); else next.add(id);
  expandedChapters.value = next;
};

const selectChapter = (id) => {
  toggleChapter(id);
  selectedChapterId.value = id;
};

const triggerChapterImport = () => chapterImportRef.value?.click();

const downloadChapterTemplate = () => {
  downloadExcelTemplate('章节导入模板.xlsx', ['章节标题', '父章节标题（可选）', '序号（可选）'], [
    '第一章 绪论', '', 1,
    '1.1 课程介绍', '第一章 绪论', 1,
    '1.2 教学要求', '第一章 绪论', 2,
  ]);
  toast.success('模板已下载', { description: '必填：章节标题；父章节标题留空则为顶级章节' });
};

const handleChapterImport = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const rows = await readExcelRows(file);
    const items = rows
      .map((row) => ({
        title: pickCell(row, ['章节标题', '章节', '标题', '名称']),
        parentTitle: pickCell(row, ['父章节标题', '父章节', '父节点', '父级']),
        orderNo: Number(pickCell(row, ['序号', '排序'])) || 0,
      }))
      .filter((c) => c.title);
    if (!items.length) {
      toast.error('未解析到章节，请使用下载的模板填写');
      return;
    }
    const res = await http.post(`/courses/${course.value.id}/chapters/import`, { chapters: items });
    const d = res?.data || {};
    await refreshCourseDetail(course.value.id);
    syncCourseLists();
    toast.success(res?.message || `导入完成：新增 ${d.added || 0}`);
    if (d.details?.length) {
      const fail = d.details.filter((x) => x.reason.includes('失败') || x.reason.includes('不存在'));
      const skip = d.details.filter((x) => x.reason.includes('跳过'));
      if (fail.length) toast.warning(`${fail.length} 条失败：${fail.map((x) => x.title).join('、')}`);
      if (skip.length) toast.info(`${skip.length} 条已存在，已跳过`);
    }
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '章节导入失败');
  } finally {
    if (chapterImportRef.value) chapterImportRef.value.value = '';
  }
};

const handleCreateChapter = async () => {
  if (!newChapterName.value.trim()) { toast.error('请填写章节名称'); return; }
  try {
    await http.post(`/courses/${course.value.id}/chapters`, {
      title: newChapterName.value.trim(),
      parentId: newChapterParent.value || undefined,
      orderNo: chapters.value.length + 1,
    });
    await refreshCourseDetail(course.value.id);
    syncCourseLists();
    if (newChapterParent.value) expandedChapters.value = new Set([...expandedChapters.value, newChapterParent.value]);
    toast.success(`章节「${newChapterName.value}」创建成功`);
    showChapterModal.value = false; newChapterName.value = ''; newChapterParent.value = '';
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  }
};

// 获取某章节下的资料
const getChapterResources = (chapterId) => resources.value.filter((r) => r.chapterId === chapterId);

// 根章节
const rootChapters = computed(() => chapters.value.filter((c) => !c.parentId).sort((a, b) => a.order - b.order));
const getChildren = (parentId) => chapters.value.filter((c) => c.parentId === parentId).sort((a, b) => a.order - b.order);
const chapterTree = computed(() => rootChapters.value.map((ch) => ({ ...ch, children: getChildren(ch.id) })));

const toggleExpand = (id) => {
  const s = new Set(expandedChapters.value);
  if (s.has(id)) s.delete(id); else s.add(id);
  expandedChapters.value = s;
};

async function handleDeleteChapter(ch) {
  const subCount = chapters.value.filter((c) => c.parentId === ch.id).length;
  const resCount = getChapterResources(ch.id).length;
  const ok = await confirmAction({
    title: '删除章节',
    description: subCount || resCount
      ? `确定删除章节「${ch.title}」吗？` + (subCount ? `将同时删除其下 ${subCount} 个子章节` : '') + (resCount ? `和 ${resCount} 份资料` : '') + `。该操作不可恢复。`
      : `确定删除章节「${ch.title}」吗？`,
    confirmText: '删除',
    danger: true,
  });
  if (!ok) return;
  try {
    await http.delete(`/courses/chapters/${ch.id}`);
    if (selectedChapterId.value === ch.id) selectedChapterId.value = null;
    await refreshCourseDetail(course.value.id);
    syncCourseLists();
    toast.success(`章节「${ch.title}」已删除`);
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '删除失败');
  }
}

const selectedChapterTitle = computed(() => {
  const found = chapters.value.find((c) => c.id === selectedChapterId.value);
  return found ? found.title : '';
});

// ── 上传资料 ──
const resourceUploadRef = ref(null);
const resources = ref(courseResources.filter((r) => r.courseId === course.value?.id).map((r) => ({ ...r })));

const triggerResourceUpload = () => resourceUploadRef.value?.click();

async function uploadResource(file, chapterId) {
  const fd = new FormData();
  fd.append('file', file);
  if (chapterId) fd.append('chapterId', chapterId);
  await http.post(`/courses/${course.value.id}/resources`, fd, { timeout: 120000 });
  await refreshCourseDetail(course.value.id);
  syncCourseLists();
}

const handleResourceUpload = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    await uploadResource(file, selectedChapterId.value);
    toast.success(`「${file.name}」上传成功`);
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  } finally {
    if (resourceUploadRef.value) resourceUploadRef.value.value = '';
  }
};

const handleDrop = async (e) => {
  const file = e.dataTransfer.files?.[0];
  if (!file) return;
  try {
    await uploadResource(file, selectedChapterId.value);
    toast.success(`「${file.name}」上传成功`);
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  }
};

const inputCls = 'w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors';
</script>
