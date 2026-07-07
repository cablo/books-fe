import { useEffect, useMemo, useState } from 'react';
import { Alert, App as AntApp, Button, Card, Col, Form, Input, List, Row, Space, Spin, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import './App.css';
import { type CreatePersonRequest, getBooksAppAPI, type PersonResponse } from '@server-api/api.ts';

type PersonFormValues = {
  firstName: string;
  lastName: string;
  books: Array<{
    title: string;
    isbn: string;
  }>;
};

function App() {
  const [form] = Form.useForm<PersonFormValues>();
  const { message } = AntApp.useApp();
  const api = useMemo(() => getBooksAppAPI(), []);
  const [persons, setPersons] = useState<PersonResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const loadPersons = async () => {
    setLoading(true);
    setError(undefined);

    try {
      const data = await api.list();
      setPersons(data);
    } catch {
      setError('Unable to load persons from the backend. Make sure the Micronaut server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchInitialPersons = async () => {
      try {
        const data = await api.list();
        if (!cancelled) {
          setPersons(data);
          setError(undefined);
        }
      } catch {
        if (!cancelled) {
          setError('Unable to load persons from the backend. Make sure the Micronaut server is running.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchInitialPersons();

    return () => {
      cancelled = true;
    };
  }, [api]);

  const handleSubmit = async (values: PersonFormValues) => {
    const payload: CreatePersonRequest = {
      firstName: values.firstName,
      lastName: values.lastName,
      books: values.books ?? [],
    };

    setSubmitting(true);
    try {
      await api.create(payload);
      message.success('Person created');
      form.resetFields();
      await loadPersons();
    } catch {
      message.error('Create request failed');
    } finally {
      setSubmitting(false);
    }
  };

  const columns: ColumnsType<PersonResponse> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: 'First name',
      dataIndex: 'firstName',
      key: 'firstName',
    },
    {
      title: 'Last name',
      dataIndex: 'lastName',
      key: 'lastName',
    },
    {
      title: 'Books',
      key: 'books',
      render: (_, record) => (
        <Space size={[4, 8]} wrap>
          {record.books.map(book => (
            <Tag key={book.isbn}>{book.title}</Tag>
          ))}
        </Space>
      ),
    },
  ];

  return (
    <div className="app-shell">
      <div className="app-content">
        <div className="app-header">
          <Typography.Title level={2} className="app-title">
            Persons Dashboard
          </Typography.Title>
          <Typography.Paragraph type="secondary">
            React + Vite + Ant Design frontend using an Orval-generated client from the Micronaut OpenAPI spec.
          </Typography.Paragraph>
        </div>

        <Row gutter={[24, 24]}>
          <Col xs={24} lg={16}>
            <Card
              title="Persons"
              extra={
                <Button onClick={() => void loadPersons()} loading={loading}>
                  Refresh
                </Button>
              }
            >
              {error ? <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} /> : null}

              {loading ? (
                <div className="centered">
                  <Spin size="large" />
                </div>
              ) : (
                <Table<PersonResponse>
                  rowKey={record => String(record.id)}
                  dataSource={persons}
                  columns={columns}
                  pagination={{ pageSize: 5 }}
                />
              )}
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card title="Create person">
              <Form<PersonFormValues>
                form={form}
                layout="vertical"
                initialValues={{
                  firstName: '',
                  lastName: '',
                  books: [{ title: '', isbn: '' }],
                }}
                onFinish={values => void handleSubmit(values)}
              >
                <Form.Item label="First name" name="firstName" rules={[{ required: true }]}>
                  <Input placeholder="John" />
                </Form.Item>
                <Form.Item label="Last name" name="lastName" rules={[{ required: true }]}>
                  <Input placeholder="Reader" />
                </Form.Item>

                <Form.List name="books">
                  {(fields, { add, remove }) => (
                    <>
                      <div className="books-header">
                        <Typography.Text strong>Books</Typography.Text>
                        <Button type="dashed" onClick={() => add({ title: '', isbn: '' })}>
                          Add book
                        </Button>
                      </div>

                      <List
                        className="book-list"
                        dataSource={fields}
                        locale={{ emptyText: 'No books added' }}
                        renderItem={field => (
                          <List.Item>
                            <Space direction="vertical" style={{ width: '100%' }}>
                              <Form.Item label="Title" name={[field.name, 'title']} rules={[{ required: true, whitespace: true }]}>
                                <Input placeholder="Book title" />
                              </Form.Item>
                              <Form.Item label="ISBN" name={[field.name, 'isbn']} rules={[{ required: true, whitespace: true }]}>
                                <Input placeholder="ISBN-NEW-001" />
                              </Form.Item>
                              <Button danger onClick={() => remove(field.name)}>
                                Remove
                              </Button>
                            </Space>
                          </List.Item>
                        )}
                      />
                    </>
                  )}
                </Form.List>

                <Button type="primary" htmlType="submit" loading={submitting} block>
                  Create person
                </Button>
              </Form>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}

export default App;
