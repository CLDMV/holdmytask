/**
 *
 *	@Project: @cldmv/holdmytask
 *	@Filename: examples/old/test-breaking-point.mjs
 *	@Date: 2025-11-12T17:17:47-08:00 (1762996667)
 *	@Author: Nate Corcoran <CLDMV>
 *	@Email: <Shinrai@users.noreply.github.com>
 *	-----
 *	@Last modified by: Nate Corcoran <CLDMV> (Shinrai@users.noreply.github.com)
 *	@Last modified time: 2026-11-28T10:01:56-08:00 (1795888916)
 *	-----
 *	@Copyright: Copyright (c) 2013-2026 Catalyzed Motivation Inc. All rights reserved.
 *
 */

import { findBreakingPoint } from "./breaking-point-analysis.mjs";

console.log("🎯 BREAKING POINT ANALYSIS");
console.log("Finding exactly when coalescing timing becomes problematic...\n");

findBreakingPoint().catch(console.error);
