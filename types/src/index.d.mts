/**
 *
 *	@Project: @cldmv/holdmytask
 *	@Filename: types/src/index.d.mts
 *	@Date: 2026-11-02T00:13:24+00:00 (1793578404)
 *	@Author: Nate Corcoran <CLDMV>
 *	@Email: <Shinrai@users.noreply.github.com>
 *	-----
 *	@Last modified by: Nate Corcoran <CLDMV> (Shinrai@users.noreply.github.com)
 *	@Last modified time: 2026-12-08T23:50:30-08:00 (1796802630)
 *	-----
 *	@Copyright: Copyright (c) 2013-2026 Catalyzed Motivation Inc. All rights reserved.
 *
 */

/**
 * Creates a HoldMyTask instance for task queue management
 * @param {object} [options={}] - Configuration options
 * @returns {Promise<HoldMyTask>} HoldMyTask instance
 */
export function createHoldMyTask(options?: object): Promise<HoldMyTask>;
/**
 * Create a task queue instance
 * @param {object} [options={}] - Configuration options
 * @returns {Promise<HoldMyTask>} HoldMyTask instance
 */
export function createQueue(options?: object): Promise<HoldMyTask>;
/**
 * Create a task manager instance
 * @param {object} [options={}] - Configuration options
 * @returns {Promise<HoldMyTask>} HoldMyTask instance
 */
export function createTaskManager(options?: object): Promise<HoldMyTask>;
/**
 * Create a task processor instance
 * @param {object} [options={}] - Configuration options
 * @returns {Promise<HoldMyTask>} HoldMyTask instance
 */
export function createTaskProcessor(options?: object): Promise<HoldMyTask>;
import { HoldMyTask } from "./hold-my-task.mjs";
export { HoldMyTask, HoldMyTask as default, HoldMyTask as queue, HoldMyTask as Queue, HoldMyTask as TaskManager, HoldMyTask as TaskQueue, HoldMyTask as QueueManager, HoldMyTask as TaskProcessor };
//# sourceMappingURL=index.d.mts.map