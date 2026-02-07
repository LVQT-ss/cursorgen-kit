'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
      Table,
      TableBody,
      TableCell,
      TableHead,
      TableHeader,
      TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
      Dialog,
      DialogContent,
      DialogDescription,
      DialogFooter,
      DialogHeader,
      DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Trash2, Edit, Star, Search, MessageSquare, ExternalLink } from 'lucide-react';
import { adminCommentsApi } from '@/lib/api/reactions.api';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import Link from 'next/link';

interface Comment {
      id: string;
      content: string;
      rating: number | null;
      isApproved: boolean;
      createdAt: string;
      user: {
            id: string;
            fullName: string;
            email: string;
      };
      product: {
            id: string;
            nameVi: string;
            nameEn: string;
            slugVi: string;
      };
}

export default function AdminCommentsPage() {
      const queryClient = useQueryClient();
      const [search, setSearch] = useState('');
      const [editingComment, setEditingComment] = useState<Comment | null>(null);
      const [editContent, setEditContent] = useState('');
      const [deleteId, setDeleteId] = useState<string | null>(null);

      const { data, isLoading } = useQuery({
            queryKey: ['admin-comments'],
            queryFn: () => adminCommentsApi.getComments(1, 100),
      });

      const deleteMutation = useMutation({
            mutationFn: adminCommentsApi.deleteComment,
            onSuccess: () => {
                  toast.success('Đã xóa comment');
                  queryClient.invalidateQueries({ queryKey: ['admin-comments'] });
                  setDeleteId(null);
            },
            onError: () => toast.error('Lỗi khi xóa'),
      });

      const updateMutation = useMutation({
            mutationFn: ({ id, isApproved }: { id: string; isApproved: boolean }) =>
                  adminCommentsApi.updateComment(id, isApproved),
            onSuccess: () => {
                  toast.success('Đã cập nhật');
                  queryClient.invalidateQueries({ queryKey: ['admin-comments'] });
                  setEditingComment(null);
            },
            onError: () => toast.error('Lỗi khi cập nhật'),
      });

      const comments: Comment[] = data?.items || [];

      // Filter by search
      const filtered = comments.filter((c) => {
            if (!search) return true;
            const s = search.toLowerCase();
            return (
                  c.content.toLowerCase().includes(s) ||
                  c.user.fullName?.toLowerCase().includes(s) ||
                  c.user.email?.toLowerCase().includes(s) ||
                  c.product.nameVi?.toLowerCase().includes(s)
            );
      });

      // Stats
      const stats = {
            total: comments.length,
            withRating: comments.filter((c) => c.rating).length,
            avgRating:
                  comments.filter((c) => c.rating).reduce((sum, c) => sum + (c.rating || 0), 0) /
                  (comments.filter((c) => c.rating).length || 1),
      };

      if (isLoading) return <div className="p-8 text-center">Loading...</div>;

      return (
            <div className="space-y-6">
                  {/* Header */}
                  <div>
                        <h3 className="text-lg font-medium">Quản lý Đánh giá & Bình luận</h3>
                        <p className="text-sm text-muted-foreground">
                              Xem và quản lý tất cả đánh giá sản phẩm
                        </p>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 rounded-lg border bg-card">
                              <div className="flex items-center gap-3">
                                    <MessageSquare className="h-8 w-8 text-blue-500" />
                                    <div>
                                          <div className="text-2xl font-bold">{stats.total}</div>
                                          <div className="text-xs text-muted-foreground">Tổng comments</div>
                                    </div>
                              </div>
                        </div>
                        <div className="p-4 rounded-lg border bg-card">
                              <div className="flex items-center gap-3">
                                    <Star className="h-8 w-8 text-yellow-500" />
                                    <div>
                                          <div className="text-2xl font-bold">{stats.withRating}</div>
                                          <div className="text-xs text-muted-foreground">Có đánh giá sao</div>
                                    </div>
                              </div>
                        </div>
                        <div className="p-4 rounded-lg border bg-card">
                              <div className="flex items-center gap-3">
                                    <Star className="h-8 w-8 fill-yellow-400 text-yellow-400" />
                                    <div>
                                          <div className="text-2xl font-bold">{stats.avgRating.toFixed(1)}</div>
                                          <div className="text-xs text-muted-foreground">Điểm trung bình</div>
                                    </div>
                              </div>
                        </div>
                  </div>

                  {/* Search */}
                  <div className="relative max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                              placeholder="Tìm theo nội dung, user, sản phẩm..."
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                              className="pl-9"
                        />
                  </div>

                  {/* Table */}
                  <div className="rounded-md border">
                        <Table>
                              <TableHeader>
                                    <TableRow>
                                          <TableHead>Sản phẩm</TableHead>
                                          <TableHead>Người dùng</TableHead>
                                          <TableHead>Nội dung</TableHead>
                                          <TableHead>Rating</TableHead>
                                          <TableHead>Thời gian</TableHead>
                                          <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                              </TableHeader>
                              <TableBody>
                                    {filtered.map((comment) => (
                                          <TableRow key={comment.id}>
                                                <TableCell>
                                                      <Link
                                                            href={`/accounts/${comment.product.slugVi}`}
                                                            className="flex items-center gap-1 text-sm hover:underline text-primary"
                                                            target="_blank"
                                                      >
                                                            {comment.product.nameVi}
                                                            <ExternalLink className="h-3 w-3" />
                                                      </Link>
                                                </TableCell>
                                                <TableCell>
                                                      <div className="text-sm font-medium">{comment.user.fullName}</div>
                                                      <div className="text-xs text-muted-foreground">{comment.user.email}</div>
                                                </TableCell>
                                                <TableCell className="max-w-xs">
                                                      <p className="text-sm line-clamp-2">{comment.content}</p>
                                                </TableCell>
                                                <TableCell>
                                                      {comment.rating ? (
                                                            <div className="flex items-center gap-1">
                                                                  {[...Array(5)].map((_, i) => (
                                                                        <Star
                                                                              key={i}
                                                                              className={`h-4 w-4 ${i < comment.rating!
                                                                                          ? 'fill-yellow-400 text-yellow-400'
                                                                                          : 'text-gray-300'
                                                                                    }`}
                                                                        />
                                                                  ))}
                                                            </div>
                                                      ) : (
                                                            <Badge variant="outline" className="text-xs">Reply</Badge>
                                                      )}
                                                </TableCell>
                                                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                                                      {formatDistanceToNow(new Date(comment.createdAt), {
                                                            addSuffix: true,
                                                            locale: vi,
                                                      })}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                      <div className="flex justify-end gap-1">
                                                            <Button
                                                                  variant="ghost"
                                                                  size="icon"
                                                                  className="h-8 w-8"
                                                                  onClick={() => {
                                                                        setEditingComment(comment);
                                                                        setEditContent(comment.content);
                                                                  }}
                                                            >
                                                                  <Edit className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                  variant="ghost"
                                                                  size="icon"
                                                                  className="h-8 w-8 text-destructive hover:text-destructive"
                                                                  onClick={() => setDeleteId(comment.id)}
                                                            >
                                                                  <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                      </div>
                                                </TableCell>
                                          </TableRow>
                                    ))}
                                    {filtered.length === 0 && (
                                          <TableRow>
                                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                                      Không có comment nào
                                                </TableCell>
                                          </TableRow>
                                    )}
                              </TableBody>
                        </Table>
                  </div>

                  {/* Delete Dialog */}
                  <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
                        <DialogContent>
                              <DialogHeader>
                                    <DialogTitle>Xóa comment?</DialogTitle>
                                    <DialogDescription>
                                          Comment này sẽ bị xóa vĩnh viễn. Bạn chắc chắn?
                                    </DialogDescription>
                              </DialogHeader>
                              <DialogFooter>
                                    <Button variant="outline" onClick={() => setDeleteId(null)}>
                                          Hủy
                                    </Button>
                                    <Button
                                          variant="destructive"
                                          onClick={() => deleteId && deleteMutation.mutate(deleteId)}
                                          disabled={deleteMutation.isPending}
                                    >
                                          {deleteMutation.isPending ? 'Đang xóa...' : 'Xóa'}
                                    </Button>
                              </DialogFooter>
                        </DialogContent>
                  </Dialog>

                  {/* Edit Dialog */}
                  <Dialog open={!!editingComment} onOpenChange={() => setEditingComment(null)}>
                        <DialogContent>
                              <DialogHeader>
                                    <DialogTitle>Xem chi tiết comment</DialogTitle>
                              </DialogHeader>
                              {editingComment && (
                                    <div className="space-y-4">
                                          <div>
                                                <label className="text-sm font-medium">Sản phẩm</label>
                                                <p className="text-sm text-muted-foreground">
                                                      {editingComment.product.nameVi}
                                                </p>
                                          </div>
                                          <div>
                                                <label className="text-sm font-medium">Người dùng</label>
                                                <p className="text-sm text-muted-foreground">
                                                      {editingComment.user.fullName} ({editingComment.user.email})
                                                </p>
                                          </div>
                                          {editingComment.rating && (
                                                <div>
                                                      <label className="text-sm font-medium">Rating</label>
                                                      <div className="flex gap-1 mt-1">
                                                            {[...Array(5)].map((_, i) => (
                                                                  <Star
                                                                        key={i}
                                                                        className={`h-5 w-5 ${i < editingComment.rating!
                                                                                    ? 'fill-yellow-400 text-yellow-400'
                                                                                    : 'text-gray-300'
                                                                              }`}
                                                                  />
                                                            ))}
                                                      </div>
                                                </div>
                                          )}
                                          <div>
                                                <label className="text-sm font-medium">Nội dung</label>
                                                <Textarea
                                                      value={editContent}
                                                      onChange={(e) => setEditContent(e.target.value)}
                                                      rows={4}
                                                      disabled
                                                      className="mt-1"
                                                />
                                                <p className="text-xs text-muted-foreground mt-1">
                                                      * Admin không thể sửa nội dung, chỉ có thể xóa
                                                </p>
                                          </div>
                                    </div>
                              )}
                              <DialogFooter>
                                    <Button variant="outline" onClick={() => setEditingComment(null)}>
                                          Đóng
                                    </Button>
                              </DialogFooter>
                        </DialogContent>
                  </Dialog>
            </div>
      );
}
