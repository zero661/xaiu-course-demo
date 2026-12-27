<template>
  <StudentLayout v-if="!task">
    <div class="px-4 py-4 flex flex-col items-center justify-center gap-4 min-h-[50vh]">
      <AlertCircle :size="40" class="text-muted-foreground/50" />
      <p class="text-muted-foreground">任务不存在</p>
      <button
        type="button"
        class="flex items-center gap-2 h-9 px-4 border border-border rounded-xl text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
        @click="goBack()"
      >
        <ArrowLeft :size="15" />返回
      </button>
    </div>
  </StudentLayout>

  <StudentLayout v-else :title="task.name">
    <div class="px-4 py-4 space-y-4">
      <!-- 返回 -->
      <button
        type="button"
        class="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm"
        @click="goBack()"
      >
        <ArrowLeft :size="16" />返回课程任务
      </button>

      <!-- 任务信息头 -->
      <div class="bg-white rounded-2xl border border-border p-5">
        <div class="flex items-start justify-between gap-3 flex-wrap">
          <div class="flex-1 min-w-0">
            <h1 class="text-xl font-bold text-foreground">{{ task.name }}</h1>
            <div class="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground flex-wrap">
              <span class="flex items-center gap-1"><BookOpen :size="11" />{{ task.course }}</span>
              <span>·</span>
              <span>{{ task.chapter }}</span>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0 flex-wrap justify-end">
            <span v-if="isUrgent" class="text-xs text-red-600 bg-red-50 px-2.5 py-1 rounded-full font-medium">
              {{ daysLeft === 0 ? '今日截止' : daysLeft + '天后截止' }}
            </span>
            <span class="text-xs px-2.5 py-1 rounded-full font-medium" :class="statusCls(task.status)">
              {{ task.status }}
            </span>
          </div>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4">
          <div class="bg-muted/30 rounded-xl p-2.5">
            <div class="flex items-center gap-1 mb-1">
              <CalendarDays :size="11" class="text-muted-foreground" />
              <span class="text-xs text-muted-foreground">开始时间</span>
            </div>
            <div class="text-sm font-semibold text-foreground">{{ task.startDate }}</div>
          </div>
          <div class="bg-muted/30 rounded-xl p-2.5">
            <div class="flex items-center gap-1 mb-1">
              <CalendarDays :size="11" class="text-muted-foreground" />
              <span class="text-xs text-muted-foreground">截止时间</span>
            </div>
            <div class="text-sm font-semibold text-foreground">{{ task.deadline }}</div>
          </div>
          <div class="bg-muted/30 rounded-xl p-2.5">
            <div class="flex items-center gap-1 mb-1">
              <Star :size="11" class="text-muted-foreground" />
              <span class="text-xs text-muted-foreground">难度</span>
            </div>
            <div class="flex gap-0.5">
              <Star
                v-for="i in 5"
                :key="i"
                :size="12"
                :class="i <= task.difficulty ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'"
              />
            </div>
          </div>
          <div class="bg-muted/30 rounded-xl p-2.5">
            <div class="flex items-center gap-1 mb-1">
              <AlertCircle :size="11" class="text-muted-foreground" />
              <span class="text-xs text-muted-foreground">优先级</span>
            </div>
            <div class="text-sm font-semibold text-foreground">{{ task.priority }}</div>
          </div>
        </div>
        <div v-if="task.peerReview" class="flex items-center gap-2 mt-3">
          <span class="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">已开启互评</span>
        </div>
      </div>

      <!-- Tab 面板 -->
      <div class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="flex border-b border-border overflow-x-auto">
          <button
            v-for="t in tabs"
            :key="t"
            type="button"
            class="px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0"
            :class="activeTab === t ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'"
            @click="activeTab = t"
          >
            {{ t }}
          </button>
        </div>

        <!-- ─── Tab: 任务 ─────────────────────────────── -->
        <div v-if="activeTab === '任务'" class="p-4 space-y-4">
          <div>
            <div class="text-xs font-semibold text-muted-foreground mb-2">任务说明</div>
            <div class="bg-muted/30 rounded-xl px-4 py-3 text-sm text-foreground leading-relaxed">
              本任务要求各小组按课程要求完成课题研究与实践，截止前提交完整成果。
              类型：{{ task.type }}，请认真完成各子任务节点。
            </div>
          </div>

          <!-- 确认子任务列表 -->
          <div v-if="isGroupTask">
            <!-- 教师参考子任务入口（内容收进弹窗，避免主页面过于繁杂） -->
            <button
              v-if="task?.subTaskMode !== 'fixed' && teacherRefSubs.length > 0"
              type="button"
              class="w-full flex items-center gap-2 px-3 py-2 mb-3 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-left hover:border-primary/50 transition-colors"
              @click="showRefModal = true"
            >
              <FileText :size="13" class="shrink-0 text-slate-400" />
              <span class="text-xs font-medium text-slate-700 flex-1">教师参考子任务（{{ teacherRefSubs.length }}）</span>
              <span class="text-xs text-muted-foreground">点击查看 / 选用</span>
              <ChevronRight :size="13" class="text-muted-foreground shrink-0" />
            </button>

            <div class="flex items-center justify-between gap-3 mb-2">
              <div class="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <Users :size="12" />本组{{ task?.subTaskMode === 'fixed' ? '固定子任务' : '确认子任务' }}
                <span class="text-muted-foreground/70">（{{ doneCnt }}/{{ totalCnt }} 已完成/待审）</span>
              </div>
              <button
                v-if="CURRENT_ROLE === '组长' && task?.subTaskMode !== 'fixed'"
                type="button"
                class="flex items-center gap-1.5 h-8 px-3 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:opacity-90 transition-opacity shrink-0"
                @click="openCreateSubtask"
              >
                <Plus :size="13" />新建子任务
              </button>
            </div>

            <div
              class="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs mb-2"
              :class="CURRENT_ROLE === '组长' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'"
            >
              <AlertCircle :size="11" class="shrink-0" />
              {{ CURRENT_ROLE === '组长' ? '你是组长，可为组员指派子任务' : '你是组员，可认领未被指派的子任务' }}
            </div>

            <div v-if="localSubs.length === 0" class="py-6 text-center text-muted-foreground text-sm">暂无确认子任务</div>
            <div v-else class="space-y-2">
              <div
                v-for="st in localSubs"
                :key="st.id"
                class="flex items-center gap-3 px-4 py-3 bg-white rounded-xl border border-border hover:border-primary/30 transition-colors"
              >
                <div class="w-4 h-4 flex items-center justify-center shrink-0" :class="subStatusColor(st)">
                  <CheckCircle2 v-if="st.status === '已完成'" :size="15" />
                  <Clock v-else :size="15" />
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-sm font-medium text-foreground">{{ st.name }}</span>
                    <span class="text-xs px-1.5 py-0.5 rounded-full font-medium" :class="diffCls(st.difficulty)">{{ st.difficulty }}</span>
                    <span v-if="st.assignee === CURRENT_USER" class="text-xs text-primary font-medium">我的</span>
                  </div>
                  <div class="text-xs text-muted-foreground mt-0.5">
                    截止 {{ st.deadline }} ·
                    <span v-if="st.assignee" :class="st.assignee === CURRENT_USER ? 'text-primary font-medium' : ''">{{ st.assignee }}负责</span>
                    <span v-else class="text-amber-600 font-medium">待认领</span>
                  </div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <span class="text-xs px-2 py-0.5 rounded-full font-medium" :class="statusCls(st.status)">{{ st.status }}</span>
                  <button
                    v-if="CURRENT_ROLE === '组员' && !st.assignee"
                    type="button"
                    class="h-7 px-2.5 bg-primary text-primary-foreground text-xs rounded-xl font-medium hover:opacity-90 transition-opacity"
                    @click="handlePickSub(st.id, st.name)"
                  >
                    认领
                  </button>
                  <select
                    v-if="CURRENT_ROLE === '组长' && !st.assignee"
                    :value="''"
                    class="h-7 px-1.5 rounded-xl border border-border text-xs outline-none bg-background focus:border-primary"
                    @change="onAssignChange(st.id, $event)"
                  >
                    <option value="">指派...</option>
                    <option v-for="m in groupMembers" :key="m" :value="m">{{ m }}</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ─── Tab: 我的任务 ───────────────────────── -->
        <div v-if="activeTab === '我的任务'" class="p-4 space-y-3">
          <!-- 小组整体成果提交（组内成员均可提交） -->
          <div class="bg-white border border-border rounded-2xl p-4">
            <div class="flex items-center gap-2">
              <Users :size="14" class="text-primary shrink-0" />
              <span class="text-sm font-semibold text-foreground">{{ isGroupTask ? '小组整体成果' : '个人作业成果' }}</span>
              <span v-if="groupSubmissionCount > 0" class="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                已提交 {{ groupSubmissionCount }} 次
              </span>
            </div>
            <p class="text-xs text-muted-foreground mt-1">
              {{ isGroupTask ? '小组任务需合并成果（文档、讨论结果等），可由任一成员代表小组提交整体结果。' : '本任务由你独立完成，提交后可在提交记录中查看教师的批改结果。' }}
            </p>
            <button
              type="button"
              class="mt-3 flex items-center gap-1.5 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:opacity-90 transition-opacity"
              @click="goSubmit('', isGroupTask ? { group: true } : { personal: true })"
            >
              <Upload :size="13" />{{ isGroupTask ? '提交小组整体成果' : '提交个人作业' }}
            </button>
          </div>

          <div v-if="isGroupTask && mySubTasks.length === 0" class="py-10 text-center">
            <AlertCircle :size="32" class="mx-auto mb-2 text-muted-foreground/40" />
            <p class="text-sm text-muted-foreground">你还没有认领任何子任务</p>
            <p class="text-xs text-muted-foreground mt-1">前往「任务」Tab 认领子任务</p>
          </div>
          <template v-else-if="isGroupTask">
            <div v-for="st in mySubTasks" :key="st.id" class="bg-white border border-border rounded-2xl overflow-hidden">
              <div class="flex items-center gap-3 px-4 py-3 border-b border-border">
                <div class="w-4 h-4 flex items-center justify-center shrink-0" :class="myStatusColor(st)">
                  <CheckCircle2 v-if="st.status === '已完成'" :size="15" />
                  <Clock v-else :size="15" />
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-sm font-semibold text-foreground">{{ st.name }}</span>
                    <span class="text-xs px-1.5 py-0.5 rounded-full font-medium" :class="diffCls(st.difficulty)">{{ st.difficulty }}</span>
                  </div>
                  <div class="text-xs text-muted-foreground mt-0.5">截止 {{ st.deadline }}</div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <span class="text-xs px-2 py-0.5 rounded-full font-medium" :class="statusCls(st.status)">{{ st.status }}</span>
                  <button
                    v-if="st.status !== '已完成'"
                    type="button"
                    class="h-7 px-2.5 border border-primary text-primary text-xs rounded-xl hover:bg-primary/5 transition-colors"
                    @click="goSubmit(st.id)"
                  >
                    去提交
                  </button>
                </div>
              </div>

              <!-- 已有提交记录预览（最新一条）-->
              <div v-if="st.submissions.length > 0" class="px-4 py-3 bg-muted/20">
                <div class="text-xs text-muted-foreground mb-1.5">最新提交</div>
                <div class="text-xs text-foreground leading-relaxed line-clamp-2 whitespace-pre-wrap break-words">
                  {{ st.submissions[st.submissions.length - 1].content }}
                </div>
                <div v-if="st.submissions[st.submissions.length - 1].files.length > 0" class="flex gap-2 flex-wrap mt-2">
                  <button
                    v-for="(f, fi) in st.submissions[st.submissions.length - 1].files"
                    :key="fi"
                    type="button"
                    class="flex items-center gap-1.5 h-6 px-2 bg-white border border-border rounded-lg text-xs text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
                    @click="setPreview(f)"
                  >
                    <component :is="fileIcon(f.type)" :size="13" :class="fileClass(f.type)" />
                    <span class="truncate max-w-[80px]">{{ f.name }}</span>
                    <Eye :size="10" />
                  </button>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- ─── Tab: 提交记录 ───────────────────────── -->
        <div v-if="activeTab === '提交记录'" class="p-4 space-y-3">
          <!-- 小组整体成果提交记录 -->
          <div v-if="groupSubmissions.length > 0" class="bg-white border border-border rounded-2xl overflow-hidden">
            <div class="px-4 py-3 border-b border-border bg-emerald-50/50 flex items-center gap-2">
              <Users :size="13" class="text-emerald-600 shrink-0" />
              <span class="text-sm font-semibold text-foreground">{{ isGroupTask ? '小组整体成果' : '个人作业' }}</span>
              <span class="text-xs text-muted-foreground">{{ groupSubmissions.length }} 次提交</span>
            </div>
            <div class="divide-y divide-border">
              <div v-for="sub in groupSubmissions" :key="sub.id" class="px-4 py-3 space-y-2">
                <div class="flex items-center gap-2">
                  <div class="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold shrink-0">{{ sub.author[0] }}</div>
                  <span class="text-xs font-medium text-foreground">{{ sub.author }}</span>
                  <span class="text-xs text-muted-foreground">{{ sub.time }}</span>
                  <span class="text-xs px-2 py-0.5 rounded-full font-medium ml-auto" :class="statusCls(sub.status)">{{ sub.status }}</span>
                </div>
                <p class="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">{{ sub.content }}</p>
                <div class="flex items-center gap-2 flex-wrap">
                  <button type="button" class="flex items-center gap-1 h-6 px-2 text-xs text-primary border border-primary/30 rounded-lg hover:bg-primary/5 transition-colors" @click="setSubmissionPreview(sub)">
                    <Eye :size="10" />预览
                  </button>
                  <button
                    v-if="sub.author === CURRENT_USER && sub.status !== '已通过'"
                    type="button"
                    class="flex items-center gap-1 h-6 px-2 text-xs text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                    @click="handleWithdraw(sub)"
                  >
                    撤回重做
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div v-if="noSubmissions" class="py-10 text-center text-muted-foreground text-sm">暂无提交记录</div>
          <template v-else>
            <div v-for="st in submittedSubs" :key="st.id" class="bg-white border border-border rounded-2xl overflow-hidden">
              <div class="px-4 py-3 border-b border-border bg-muted/20 flex items-center gap-2">
                <span class="text-sm font-semibold text-foreground">{{ st.name }}</span>
                <span class="text-xs px-2 py-0.5 rounded-full font-medium ml-auto" :class="statusCls(st.status)">{{ st.status }}</span>
              </div>
              <div class="divide-y divide-border">
                <div v-for="sub in st.submissions" :key="sub.id" class="px-4 py-3 space-y-2">
                  <div class="flex items-center gap-2">
                    <div class="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold shrink-0">{{ sub.author[0] }}</div>
                    <span class="text-xs font-medium text-foreground">{{ sub.author }}</span>
                    <span class="text-xs text-muted-foreground">{{ sub.time }}</span>
                    <span class="text-xs px-2 py-0.5 rounded-full font-medium ml-auto" :class="statusCls(sub.status)">{{ sub.status }}</span>
                  </div>
                  <p class="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">{{ sub.content }}</p>
                  <!-- 文件列表 + 预览 -->
                  <div v-if="sub.files.length > 0" class="space-y-1.5">
                    <div v-for="(f, fi) in sub.files" :key="fi" class="flex items-center gap-2 bg-muted/40 rounded-lg px-3 py-2">
                      <component :is="fileIcon(f.type)" :size="13" :class="fileClass(f.type)" />
                      <span class="flex-1 min-w-0 text-xs text-foreground truncate">{{ f.name }}</span>
                      <span class="text-xs text-muted-foreground shrink-0">{{ f.size }}</span>
                      <button
                        type="button"
                        class="flex items-center gap-1 h-6 px-2 text-xs text-primary border border-primary/30 rounded-lg hover:bg-primary/5 transition-colors shrink-0"
                        @click="setPreview(f)"
                      >
                        <Eye :size="10" />预览
                      </button>
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <button type="button" class="flex items-center gap-1 h-6 px-2 text-xs text-primary border border-primary/30 rounded-lg hover:bg-primary/5 transition-colors" @click="setSubmissionPreview(sub)">
                      <Eye :size="10" />整条预览
                    </button>
                    <button
                      v-if="sub.author === CURRENT_USER && sub.status !== '已通过'"
                      type="button"
                      class="flex items-center gap-1 h-6 px-2 text-xs text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                      @click="handleWithdraw(sub)"
                    >
                      撤回重做
                    </button>
                  </div>
                  <p v-if="sub.status === '已打回'" class="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-1.5">
                    教师已打回，请修改后重新提交
                  </p>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- ─── Tab: 互评 ───────────────────────────── -->
        <div v-if="activeTab === '互评'" class="p-0">
          <div class="flex border-b border-border">
            <button
              v-for="p in peerTabs"
              :key="p.k"
              type="button"
              class="flex-1 h-11 text-sm font-medium transition-colors"
              :class="peerTab === p.k ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'"
              @click="peerTab = p.k"
            >
              {{ p.l }}
            </button>
          </div>

          <div v-if="peerTab === 'give'" class="p-4 space-y-3">
            <p v-if="peerSessionActive" class="text-xs text-muted-foreground">请对以下组员进行匿名评分（0–100 分）</p>
            <div v-if="!peerSessionActive" class="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
              <AlertCircle :size="14" class="shrink-0 mt-0.5" />
              <span>互评尚未开启。教师需先完成本任务的总评打分，打分完成后即可开启组内互评，请稍候。</span>
            </div>
            <template v-else>
            <div v-if="peerMembers.length === 0" class="py-6 text-center text-muted-foreground text-sm">暂无组员互评数据</div>
            <template v-else>
              <div
                v-for="m in peerMembers"
                :key="m.name"
                class="flex items-center gap-3 p-3 bg-muted/20 rounded-xl border border-border"
              >
                <div class="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-sm text-primary font-bold shrink-0">{{ m.name[0] }}</div>
                <span class="flex-1 text-sm font-medium text-foreground">{{ m.name }}</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  :value="peerScoreValue(m.name)"
                  placeholder="0–100"
                  class="w-20 h-8 px-2 rounded-xl border border-border text-sm text-center outline-none focus:border-primary transition-colors"
                  @input="onPeerScore(m.name, $event)"
                />
              </div>
            </template>
            <textarea
              v-model="peerComment"
              rows="2"
              placeholder="整体评价（可选）"
              class="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary resize-none transition-colors"
            ></textarea>
            <button
              type="button"
              class="w-full h-10 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90"
              @click="handlePeerSubmit"
            >
              匿名提交互评
            </button>
            </template>
          </div>

          <div v-if="peerTab === 'result'" class="p-4 space-y-2">
            <p class="text-xs text-muted-foreground">以下为组内互评汇总（匿名处理）</p>
            <div v-if="peerMembers.length === 0" class="py-6 text-center text-muted-foreground text-sm">暂无评分结果</div>
            <template v-else>
              <div
                v-for="m in peerMembers"
                :key="m.name"
                class="flex items-center gap-3 p-3 bg-muted/20 rounded-xl border border-border"
              >
                <div class="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-sm text-primary font-bold shrink-0">{{ m.name[0] }}</div>
                <div class="flex-1 min-w-0">
                  <div class="text-sm font-medium text-foreground">{{ m.name }}</div>
                  <div class="text-xs text-muted-foreground mt-0.5 truncate">{{ m.comment }}</div>
                </div>
                <span class="text-sm font-bold" :class="m.avgScore >= 85 ? 'text-emerald-600' : m.avgScore >= 70 ? 'text-foreground' : 'text-red-500'">
                  {{ m.avgScore }} 分
                </span>
              </div>
            </template>
          </div>
        </div>

        <!-- ─── Tab: 统计 ───────────────────────────── -->
        <div v-if="activeTab === '统计'" class="p-4 space-y-4">
          <div class="grid grid-cols-3 gap-3">
            <div
              v-for="item in statItems"
              :key="item.label"
              class="bg-muted/30 rounded-xl p-3 text-center border border-border"
            >
              <div class="text-xl font-bold text-foreground">{{ item.value }}</div>
              <div class="text-xs text-muted-foreground mt-0.5">{{ item.label }}</div>
            </div>
          </div>

          <div>
            <div class="flex justify-between mb-1.5 text-xs text-muted-foreground">
              <span>整体进度</span>
              <span class="font-semibold text-foreground">{{ pct }}%</span>
            </div>
            <div class="h-3 bg-muted rounded-full overflow-hidden">
              <div class="h-full bg-primary rounded-full transition-all" :style="{ width: pct + '%' }" />
            </div>
          </div>

          <!-- 组员贡献（来自真实互评数据里的成员列表）-->
          <div v-if="localSubs.length > 0">
            <div class="text-xs font-semibold text-muted-foreground mb-2">组员完成情况</div>
            <div class="space-y-2">
              <div v-for="member in memberStats" :key="member.m" class="flex items-center gap-3">
                <div class="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center text-xs text-primary font-bold shrink-0">{{ member.m[0] }}</div>
                <div class="flex-1 min-w-0">
                  <div class="flex justify-between mb-1 text-xs">
                    <span class="font-medium text-foreground">{{ member.m }}{{ member.m === CURRENT_USER ? '（我）' : '' }}</span>
                    <span class="text-muted-foreground">{{ member.myDone }}/{{ member.myTotal }}</span>
                  </div>
                  <div class="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      class="h-full bg-primary rounded-full"
                      :style="{ width: member.myTotal > 0 ? Math.round(member.myDone / member.myTotal * 100) + '%' : '0%' }"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 组长创建子任务 -->
    <div v-if="showSubtaskModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="showSubtaskModal = false">
      <div class="bg-white rounded-2xl border border-border w-full max-w-md p-5 space-y-4 shadow-xl">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-lg font-bold text-foreground">创建子任务</h3>
            <p class="text-xs text-muted-foreground mt-0.5">仅添加到「{{ taskGroup?.name || '本小组' }}」，不影响其他小组</p>
          </div>
          <button type="button" class="text-muted-foreground hover:text-foreground" @click="showSubtaskModal = false"><X :size="19" /></button>
        </div>
        <div>
          <label class="block text-sm font-medium text-foreground mb-1.5">子任务名称 <span class="text-red-500">*</span></label>
          <input v-model="subtaskForm.name" type="text" placeholder="例如：需求文档整理" class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none focus:border-primary" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-muted-foreground mb-1.5">负责人（可稍后指派）</label>
            <select v-model="subtaskForm.assignee" class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary">
              <option value="">待认领</option>
              <option v-for="m in groupMembers" :key="m" :value="m">{{ m }}</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-muted-foreground mb-1.5">难度</label>
            <select v-model="subtaskForm.difficulty" class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary">
              <option v-for="d in ['简单', '中等', '困难', '专家']" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
        </div>
        <div class="flex gap-3">
          <button type="button" class="flex-1 h-10 bg-primary text-primary-foreground rounded-xl text-sm font-semibold disabled:opacity-50" :disabled="creatingSubtask" @click="handleCreateSubtask">{{ creatingSubtask ? '创建中...' : '确认创建' }}</button>
          <button type="button" class="flex-1 h-10 border border-border rounded-xl text-sm hover:bg-muted/50" @click="showSubtaskModal = false">取消</button>
        </div>
      </div>
    </div>

    <!-- 教师参考子任务弹窗 -->
    <div v-if="showRefModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="showRefModal = false">
      <div class="bg-white rounded-2xl border border-border w-full max-w-md p-5 space-y-4 shadow-xl max-h-[80vh] overflow-y-auto">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-lg font-bold text-foreground">教师参考子任务</h3>
            <p class="text-xs text-muted-foreground mt-0.5">仅供参考，组长可一键选用，也可关闭后自行新建</p>
          </div>
          <button type="button" class="text-muted-foreground hover:text-foreground" @click="showRefModal = false"><X :size="19" /></button>
        </div>
        <div class="space-y-1.5">
          <div
            v-for="ref in teacherRefSubs"
            :key="ref.id"
            class="flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
          >
            <Clock :size="14" class="shrink-0 text-slate-400" />
            <div class="flex-1 min-w-0">
              <div class="text-sm text-slate-800 truncate">{{ ref.name }}</div>
              <div class="text-xs text-muted-foreground">{{ ref.difficulty }}<span v-if="ref.deadline"> · 截止 {{ ref.deadline }}</span></div>
            </div>
            <span v-if="myAdoptedRefNames.has(ref.name)" class="text-xs text-emerald-600 font-medium shrink-0">已选用</span>
            <button
              v-else-if="CURRENT_ROLE === '组长'"
              type="button"
              class="h-8 px-3 bg-primary text-primary-foreground text-xs rounded-xl font-medium hover:opacity-90 transition-opacity shrink-0"
              @click="handleAdoptRef(ref)"
            >
              选用
            </button>
            <span v-else class="text-xs text-muted-foreground shrink-0">待组长选用</span>
          </div>
        </div>
        <p v-if="CURRENT_ROLE !== '组长'" class="text-xs text-muted-foreground">只有组长可以将参考子任务选用到本组。</p>
      </div>
    </div>

    <!-- 文件预览弹窗 -->
    <div v-if="previewFile" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div class="bg-white rounded-2xl border border-border w-full max-w-lg max-h-[80vh] overflow-y-auto">
        <div class="flex items-center justify-between px-5 py-4 border-b border-border sticky top-0 bg-white rounded-t-2xl">
          <div class="flex items-center gap-2.5 min-w-0">
            <component :is="fileIcon(previewFile.type)" :size="13" :class="fileClass(previewFile.type)" />
            <span class="font-semibold text-foreground text-sm truncate">{{ previewFile.name }}</span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              class="flex items-center gap-1.5 h-8 px-3 border border-border rounded-xl text-xs text-muted-foreground hover:bg-muted/50 transition-colors"
              @click="downloadPreview"
            >
              <Download :size="11" />下载
            </button>
            <button
              type="button"
              class="w-8 h-8 flex items-center justify-center rounded-xl text-muted-foreground hover:bg-muted/50 transition-colors text-lg leading-none"
              @click="previewFile = null"
            >
              ×
            </button>
          </div>
        </div>
        <div class="p-5">
          <div class="flex items-center gap-4 mb-4 text-xs text-muted-foreground">
            <span>类型：{{ previewFile.type.toUpperCase() }}</span>
            <span>大小：{{ previewFile.size }}</span>
          </div>
          <div class="bg-muted/30 rounded-xl p-4 border border-border">
            <p class="text-xs font-semibold text-muted-foreground mb-2">文件内容预览</p>
            <p class="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{{ previewFile.preview }}</p>
          </div>
        </div>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import StudentLayout from '@/components/layouts/StudentLayout.vue';
import {
  studentTasks, subTasks, confirmedSubTasks, groups, courseGroups, submissions, CURRENT_USER,
  taskPeerReviewData, peerReviewSessions, refreshTasks, refreshPeerReviews,
} from '@/data/appData';
import http from '@/services/http';
import {
  ArrowLeft, CheckCircle2, Clock, Upload, X, FileText,
  Star, AlertCircle, Users, CalendarDays, BookOpen, Plus,
  FileSpreadsheet, File, Image, Archive, Eye, Download, ChevronRight,
} from 'lucide-vue-next';
import { toast } from 'vue-sonner';

// ── 当前用户在本课程小组中的角色 ─────────────────────────
const CURRENT_ROLE = computed(() => {
  // 1) 优先取小组详情里“我的成员角色”（后端返回的真实角色）
  const detail = courseGroups[task.value?.courseId];
  const mine = detail?.members?.find((m) => m.name === CURRENT_USER);
  if (mine?.role) return mine.role;
  // 2) 再取 groups 列表标注的 myRole
  const group = taskGroup.value;
  if (group?.myRole) return group.myRole;
  // 3) 最后按组长姓名回退
  if (group?.leader && group.leader === CURRENT_USER) return '组长';
  return '组员';
});

// ── Tab 定义 ─────────────────────────────────────────────
const BASE_TABS = ['任务', '我的任务', '提交记录', '统计'];
const PEER_TAB = '互评';
const peerTabs = [
  { k: 'give', l: '我来评分' },
  { k: 'result', l: '评分结果' },
];

// ── 样式常量 ─────────────────────────────────────────────
const STATUS_CLS = {
  已评分: 'bg-emerald-50 text-emerald-700',
  已提交: 'bg-blue-50 text-blue-700',
  进行中: 'bg-amber-50 text-amber-700',
  未开始: 'bg-muted text-muted-foreground',
  已逾期: 'bg-red-50 text-red-600',
  已完成: 'bg-emerald-50 text-emerald-700',
  待审核: 'bg-amber-50 text-amber-700',
  已通过: 'bg-emerald-50 text-emerald-700',
  已驳回: 'bg-red-50 text-red-600',
  已打回: 'bg-red-50 text-red-600',
};

const DIFF_CLS = {
  简单: 'bg-emerald-50 text-emerald-700',
  中等: 'bg-blue-50 text-blue-700',
  困难: 'bg-amber-50 text-amber-700',
  专家: 'bg-red-50 text-red-600',
};

function statusCls(s) {
  return STATUS_CLS[s] ?? 'bg-muted text-muted-foreground';
}

function diffCls(d) {
  return DIFF_CLS[d] ?? 'bg-muted text-muted-foreground';
}

// ── 文件图标 ─────────────────────────────────────────────
function fileIcon(type) {
  if (type === 'pdf') return FileText;
  if (type === 'docx') return FileText;
  if (type === 'xlsx') return FileSpreadsheet;
  if (type === 'pptx') return FileText;
  if (type === 'png' || type === 'jpg') return Image;
  if (type === 'zip') return Archive;
  return File;
}

function fileClass(type) {
  if (type === 'pdf') return 'text-red-500 shrink-0';
  if (type === 'docx') return 'text-blue-500 shrink-0';
  if (type === 'xlsx') return 'text-emerald-600 shrink-0';
  if (type === 'pptx') return 'text-orange-500 shrink-0';
  if (type === 'png' || type === 'jpg') return 'text-violet-500 shrink-0';
  return 'text-muted-foreground shrink-0';
}

function fileExt(f) {
  return f.name.split('.').pop() ?? 'txt';
}

// ── 路由与任务 ────────────────────────────────────────────
const route = useRoute();
const router = useRouter();
const taskId = route.params.taskId;
const task = computed(() => studentTasks.find((t) => t.id === taskId));
const isGroupTask = computed(() => task.value?.assignee !== '个人');
// 当前任务所属教学班中，自己所在的小组
const taskGroup = computed(() =>
  groups.find((g) => g.courseId === task.value?.courseId && (g.isMember || (g.members || []).includes(CURRENT_USER))) || null
);
const taskGroupId = computed(() => taskGroup.value?.id || '');

/** 返回：回到当前课程的任务页，而不是全部任务列表 */
function goBack() {
  const courseId = task.value?.courseId;
  if (courseId) router.push(`/student/courses/${courseId}?tab=tasks`);
  else router.push('/student/courses');
}

// ── Tab 状态 ──────────────────────────────────────────
const activeTab = ref('任务');

// ── 确认子任务数据（当前用户小组，仅此任务）────────────
const confirmedKey = computed(() => `${taskId}--${taskGroupId.value}`);
const localSubs = ref(confirmedSubTasks[confirmedKey.value] ?? []);

// 教师参考子任务（leader 模式下供组长选用）
const teacherRefSubs = computed(() =>
  subTasks.filter((s) => s.taskId === taskId && s.source === 'teacher_ref'),
);

// 本组已经选用过的参考子任务名称（用于一键选用时查重提示）
const myAdoptedRefNames = computed(() =>
  new Set(localSubs.value.filter((s) => s.source === 'group_local').map((s) => s.name)),
);

// 写操作成功后从 store 同步本地副本
function syncSubTasks() {
  localSubs.value = (confirmedSubTasks[confirmedKey.value] ?? []).map((s) => ({
    ...s,
    submissions: s.submissions ?? [],
  }));
}

// 我的子任务（已认领）
const mySubTasks = computed(() => localSubs.value.filter((s) => s.assignee === CURRENT_USER));

function subStatusColor(st) {
  if (st.status === '已完成') return 'text-emerald-500';
  if (st.status === '进行中') return 'text-amber-500';
  if (st.status === '待审核') return 'text-blue-500';
  return 'text-muted-foreground';
}

function myStatusColor(st) {
  if (st.status === '已完成') return 'text-emerald-500';
  if (st.status === '进行中') return 'text-amber-500';
  return 'text-muted-foreground';
}

// 认领操作
async function handlePickSub(subId, subName) {
  try {
    await http.post(`/tasks/subtasks/${subId}/claim`);
    await refreshTasks();
    syncSubTasks();
    toast.success(`已认领子任务「${subName}」`);
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
}

// 指派操作（组长）
async function handleAssign(subId, member) {
  try {
    await http.put(`/tasks/subtasks/${subId}`, { assignee: member, status: '进行中' });
    await refreshTasks();
    syncSubTasks();
    toast.success(`已指派「${member}」`);
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
}

function onAssignChange(subId, e) {
  if (e.target.value) handleAssign(subId, e.target.value);
}

// 组长在当前任务内直接创建本组子任务
const showSubtaskModal = ref(false);
const showRefModal = ref(false);
const creatingSubtask = ref(false);
const subtaskForm = ref({ name: '', assignee: '', difficulty: '中等' });

function openCreateSubtask() {
  subtaskForm.value = { name: '', assignee: '', difficulty: '中等' };
  showSubtaskModal.value = true;
}

async function handleCreateSubtask() {
  if (!subtaskForm.value.name.trim()) {
    toast.error('请填写子任务名称');
    return;
  }
  if (!taskGroupId.value) {
    toast.error('未找到你所在的小组');
    return;
  }
  creatingSubtask.value = true;
  try {
    await http.post(`/tasks/${taskId}/subtasks`, {
      name: subtaskForm.value.name.trim(),
      groupId: taskGroupId.value,
      groupName: taskGroup.value?.name || '',
      assignee: subtaskForm.value.assignee || undefined,
      difficulty: subtaskForm.value.difficulty,
      source: 'group_local',
    });
    await refreshTasks();
    syncSubTasks();
    showSubtaskModal.value = false;
    toast.success(`子任务「${subtaskForm.value.name.trim()}」创建成功`);
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '创建失败');
  } finally {
    creatingSubtask.value = false;
  }
}

// 组长选用教师参考子任务 → 为自己小组复制一条
async function handleAdoptRef(ref) {
  if (!taskGroupId.value) { toast.error('未找到你所在的小组'); return; }
  try {
    await http.post(`/tasks/${taskId}/subtasks/use-ref/${ref.id}`, {
      groupId: taskGroupId.value,
      groupName: taskGroup.value?.name || '',
    });
    await refreshTasks();
    syncSubTasks();
    toast.success(`已选用「${ref.name}」为小组子任务`);
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '选用失败');
  }
}

// ── 提交（独立提交页）────────────────────────────────
function goSubmit(subId, opts = {}) {
  const query = {};
  if (opts.personal) query.scope = 'personal';
  else if (opts.group) query.scope = 'group';
  else if (subId) query.subtask = subId;
  router.push({ path: `/student/tasks/${taskId}/submit`, query });
}

// 小组整体成果或个人作业提交（均无 subtaskId）
const groupSubmissions = computed(() => {
  const list = submissions.filter((s) => s.taskId === taskId && !s.subtaskId && (isGroupTask.value
    ? s.groupId === taskGroupId.value
    : !s.groupId && s.student === CURRENT_USER));
  return list.map((s) => ({ ...s, author: s.student }));
});
const groupSubmissionCount = computed(() => groupSubmissions.value.length);

// ── 提交撤回重做 ──────────────────────────────────────
async function handleWithdraw(sub) {
  try {
    await http.delete(`/tasks/submissions/${sub.id}`);
    await refreshTasks();
    syncSubTasks();
    toast.success('已撤回，可重新提交');
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
}

// ── 文件/整条提交预览 ─────────────────────────────────
const previewFile = ref(null);

function setPreview(f) {
  previewFile.value = f;
}

function setSubmissionPreview(sub) {
  previewFile.value = {
    name: `${sub.author} 的提交 · ${sub.time}`,
    type: 'txt',
    size: `${(sub.content || '').length} 字`,
    preview: sub.content || '（无文字内容）',
  };
}

function downloadPreview() {
  toast.success(`下载「${previewFile.value.name}」`);
}

// ── 互评状态 ─────────────────────────────────────────
const peerTab = ref('give');
const peerScores = ref({});
const peerComment = ref('');

// 使用真实互评数据
const peerGroupData = computed(() =>
  (taskPeerReviewData[taskId ?? ''] ?? []).find((g) => g.groupId === taskGroupId.value),
);
const peerMembers = computed(() =>
  peerGroupData.value ? peerGroupData.value.members.filter((m) => m.name !== CURRENT_USER) : [],
);

function peerScoreValue(name) {
  return peerScores.value[name] ?? '';
}

function onPeerScore(name, e) {
  peerScores.value = { ...peerScores.value, [name]: e.target.value };
}

async function handlePeerSubmit() {
  if (peerMembers.value.length === 0) {
    toast.error('暂无组员互评数据');
    return;
  }
  const allScored = peerMembers.value.every((m) => peerScores.value[m.name] && Number(peerScores.value[m.name]) > 0);
  if (!allScored) {
    toast.error('请为所有组员评分');
    return;
  }
  const session = peerReviewSessions.find((s) => s.taskId === taskId && s.status === '进行中')
    || peerReviewSessions.find((s) => s.status === '进行中');
  if (!session) {
    toast.error('当前任务暂无进行中的互评活动');
    return;
  }
  try {
    for (const m of peerMembers.value) {
      await http.post('/peer-reviews/submit', {
        sessionId: session.id,
        toStudent: m.name,
        score: Number(peerScores.value[m.name]),
        comment: peerComment.value || '',
        groupId: taskGroupId.value || null,
      });
    }
    await refreshPeerReviews();
    await refreshTasks();
    syncSubTasks();
    toast.success('互评已匿名提交');
    peerScores.value = {};
    peerComment.value = '';
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
}

// ── 统计 ─────────────────────────────────────────────
const totalCnt = computed(() => localSubs.value.length);
const doneCnt = computed(() => localSubs.value.filter((s) => s.status === '已完成' || s.status === '待审核').length);
const pct = computed(() => (totalCnt.value > 0 ? Math.round((doneCnt.value / totalCnt.value) * 100) : 0));

const groupMembers = computed(() => taskGroup.value?.members?.length
  ? taskGroup.value.members
  : (peerGroupData.value ? [CURRENT_USER, ...peerMembers.value.map((m) => m.name)] : [CURRENT_USER]));

const statItems = computed(() => [
  { label: '总子任务', value: totalCnt.value },
  { label: '已完成/待审', value: doneCnt.value },
  { label: '完成率', value: `${pct.value}%` },
]);

const memberStats = computed(() => groupMembers.value.map((m) => {
  const myDone = localSubs.value.filter((s) => s.assignee === m && (s.status === '已完成' || s.status === '待审核')).length;
  const myTotal = localSubs.value.filter((s) => s.assignee === m).length;
  return { m, myDone, myTotal };
}));

const submittedSubs = computed(() => mySubTasks.value.filter((s) => s.submissions.length > 0));
const noSubmissions = computed(() => mySubTasks.value.every((s) => s.submissions.length === 0) && groupSubmissions.value.length === 0);

const showPeerTab = computed(() => (task.value ? task.value.peerReview : false));
// 学生只有在教师已开启互评会话（教师完成总评打分后才会开启）时才能进行互评
const peerSessionActive = computed(() =>
  peerReviewSessions.some((s) => s.taskId === taskId && s.status === '进行中'));
const tabs = computed(() => [...BASE_TABS, ...(showPeerTab.value ? [PEER_TAB] : [])]);

const daysLeft = computed(() => (task.value
  ? Math.ceil((new Date(task.value.deadline).getTime() - Date.now()) / 86400000)
  : 0));
const isUrgent = computed(() => (task.value
  ? daysLeft.value >= 0 && daysLeft.value <= 3 && task.value.status !== '已评分'
  : false));
</script>
