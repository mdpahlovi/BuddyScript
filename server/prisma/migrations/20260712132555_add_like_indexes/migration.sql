-- CreateIndex
CREATE INDEX "comment_like_commentId_createdAt_idx" ON "comment_like"("commentId", "createdAt");

-- CreateIndex
CREATE INDEX "comment_like_userId_idx" ON "comment_like"("userId");

-- CreateIndex
CREATE INDEX "post_like_postId_createdAt_idx" ON "post_like"("postId", "createdAt");

-- CreateIndex
CREATE INDEX "post_like_userId_idx" ON "post_like"("userId");
