"""Initial visitor schema

Revision ID: 001_initial_visitor_schema
Revises: 
Create Date: 2026-11-23 15:20:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '001_initial_visitor_schema'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'visitor_enquiries',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('full_name', sa.String(length=100), nullable=False),
        sa.Column('company_name', sa.String(length=150), nullable=True),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('phone', sa.String(length=20), nullable=False),
        sa.Column('subject', sa.String(length=200), nullable=False),
        sa.Column('message', sa.Text(), nullable=False),
        sa.Column('status', sa.String(length=30), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_visitor_enquiries_id'), 'visitor_enquiries', ['id'], unique=False)
    op.create_index(op.f('ix_visitor_enquiries_email'), 'visitor_enquiries', ['email'], unique=False)
    op.create_index(op.f('ix_visitor_enquiries_full_name'), 'visitor_enquiries', ['full_name'], unique=False)

    op.create_table(
        'demo_requests',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('full_name', sa.String(length=100), nullable=False),
        sa.Column('company_name', sa.String(length=150), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('phone', sa.String(length=20), nullable=False),
        sa.Column('preferred_date', sa.Date(), nullable=False),
        sa.Column('preferred_time', sa.String(length=50), nullable=False),
        sa.Column('message', sa.Text(), nullable=True),
        sa.Column('status', sa.String(length=30), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_demo_requests_id'), 'demo_requests', ['id'], unique=False)
    op.create_index(op.f('ix_demo_requests_email'), 'demo_requests', ['email'], unique=False)
    op.create_index(op.f('ix_demo_requests_full_name'), 'demo_requests', ['full_name'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_demo_requests_full_name'), table_name='demo_requests')
    op.drop_index(op.f('ix_demo_requests_email'), table_name='demo_requests')
    op.drop_index(op.f('ix_demo_requests_id'), table_name='demo_requests')
    op.drop_table('demo_requests')

    op.drop_index(op.f('ix_visitor_enquiries_full_name'), table_name='visitor_enquiries')
    op.drop_index(op.f('ix_visitor_enquiries_email'), table_name='visitor_enquiries')
    op.drop_index(op.f('ix_visitor_enquiries_id'), table_name='visitor_enquiries')
    op.drop_table('visitor_enquiries')
