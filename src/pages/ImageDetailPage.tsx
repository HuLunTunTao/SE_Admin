import { useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

export default function ImageDetailPage() {
  const { imageId } = useParams<{ imageId: string }>();
  return (
    <div>
      <PageHeader title={`图片详情 — #${imageId}`} />
      <NotConnectedPanel title="图片详情治理尚未接入" missingApis={['GET /admin/images/:id', 'POST /admin/images/:id/soft_delete']}>
        <p>未来支持：查看图片详情、URL、storage key、引用关系、上传者、软删除、恢复。</p>
      </NotConnectedPanel>
    </div>
  );
}
