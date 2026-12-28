import pyarrow.fs as fs, pyarrow.dataset as ds, pyarrow.compute as pc, sys, pyarrow.parquet as pq
from concurrent.futures import ThreadPoolExecutor
s=fs.S3FileSystem(anonymous=True,region='us-west-2')
R='overturemaps-us-west-2/release/2026-12-16.0/'
W,S,E,N=-8.6420,41.1330,-8.6000,41.1520
def get(theme,typ,out):
    files=[x for x in s.get_file_info(fs.FileSelector(f'{R}theme={theme}/type={typ}')) if x.size]
    def chk(f):
        p=pq.ParquetFile(s.open_input_file(f.path)); md=p.metadata; hit=[]
        names={md.schema.column(i).path:i for i in range(md.num_columns)}
        ix=[names['bbox.'+k] for k in('xmin','xmax','ymin','ymax')]
        for g in range(md.num_row_groups):
            c=[md.row_group(g).column(i).statistics for i in ix]
            if all(c) and c[0].min<=E and c[1].max>=W and c[2].min<=N and c[3].max>=S: hit.append(g)
        if not hit:return None
        t=p.read_row_groups(hit); b=t['bbox'].combine_chunks()
        m=pc.and_(pc.and_(pc.less_equal(b.field('xmin'),E),pc.greater_equal(b.field('xmax'),W)),pc.and_(pc.less_equal(b.field('ymin'),N),pc.greater_equal(b.field('ymax'),S)))
        return t.filter(m)
    with ThreadPoolExecutor(24) as ex: r=[t for t in ex.map(chk,files) if t is not None and len(t)]
    import pyarrow as pa
    t=pa.concat_tables(r,promote_options='permissive'); pq.write_table(t,f'/root/dados/{out}.parquet'); print(out,len(files),len(t),flush=True)
for a in [('base','land','terra')]:
    get(*a)
