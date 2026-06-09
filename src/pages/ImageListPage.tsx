import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

export default function ImageListPage() {
  return (
    <div>
      <PageHeader title="图片治理" description="管理商品图片和用户上传内容" />
      <NotConnectedPanel title="图片治理功能尚未接入" missingApis={['GET /admin/images', 'POST /admin/images/:id/soft_delete', 'POST /admin/images/:id/restore']}>
        <p>当前后端未实现管理端图片治理接口。未来支持：图片列表、违规标记、软删除、恢复、孤儿图片清理。</p>
      </NotConnectedPanel>
    </div>
  );
}
